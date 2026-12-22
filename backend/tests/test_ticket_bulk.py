import asyncio
import os
import unittest
from unittest.mock import patch

# Tests always use an isolated in-memory database.
os.environ["DATABASE_URL"] = "sqlite://"

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.requests import Request

from app.database import Base
from app.models.ticket import Ticket
from app.routes.tickets import bulk_upload_tickets, create_ticket, TicketCreate
from app.services.ticket_csv import MAX_CSV_BYTES, parse_ticket_csv


def csv_request(content, content_type=b"text/csv"):
    sent = False

    async def receive():
        nonlocal sent
        if sent:
            return {"type": "http.disconnect"}
        sent = True
        return {"type": "http.request", "body": content, "more_body": False}

    return Request({"type": "http", "headers": [(b"content-type", content_type)]}, receive)


class BulkTicketTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
        )
        Base.metadata.create_all(self.engine)
        self.db = sessionmaker(bind=self.engine)()
        self.predict = patch("app.routes.tickets.predict_category", side_effect=self.predict_category)
        self.predict.start()

    def tearDown(self):
        self.predict.stop()
        self.db.close()
        self.engine.dispose()

    @staticmethod
    def predict_category(instruction):
        if instruction == "Model failure":
            raise RuntimeError("Prediction failed")
        return "Orders"

    def upload(self, content, content_type=b"text/csv"):
        return asyncio.run(bulk_upload_tickets(csv_request(content, content_type), self.db))

    def test_mixed_rows_use_existing_creation_flow(self):
        result = self.upload(
            b'\xef\xbb\xbfcustomer_name,instruction\r\n'
            b'Ana,"My order, please help"\r\n'
            b',Missing name\r\n'
            b'Lee,charged twice\r\n'
            b'Pat,Model failure\r\n'
            b'Sam,ab\r\n'
        )
        self.assertEqual((result["successful"], result["failed"]), (2, 3))
        self.assertEqual([f["row"] for f in result["failures"]], [3, 5, 6])
        tickets = self.db.query(Ticket).order_by(Ticket.customer_name).all()
        self.assertEqual([t.customer_name for t in tickets], ["Ana", "Lee"])
        self.assertEqual([t.urgency for t in tickets], ["Normal", "High"])
        self.assertTrue(all(t.category == "Orders" and t.status == "Open" for t in tickets))
        single = create_ticket(TicketCreate(customer_name="Solo", instruction="Urgent issue"), self.db)
        self.assertEqual(single["ticket"]["urgency"], "High")

    def test_invalid_files_do_not_create_tickets(self):
        cases = [
            (b"", b"text/csv", 400),
            (b"name,instruction\nAna,hello", b"text/csv", 400),
            (b'customer_name,instruction\nAna,"unclosed', b"text/csv", 400),
            (b"customer_name,instruction\n\xff,hello", b"text/csv", 400),
            (b"hello", b"application/json", 415),
            (b"x" * (MAX_CSV_BYTES + 1), b"text/csv", 413),
        ]
        for content, media_type, status in cases:
            with self.subTest(status=status, size=len(content)):
                with self.assertRaises(HTTPException) as error:
                    self.upload(content, media_type)
                self.assertEqual(error.exception.status_code, status)
        self.assertEqual(self.db.query(Ticket).count(), 0)

    def test_csv_structure_and_limit(self):
        records = parse_ticket_csv(b'instruction,customer_name\n"two\nlines",Ana\nextra,Lee,value\n')
        self.assertEqual(records[0][0], 2)
        self.assertEqual(records[0][1]["customer_name"], "Ana")
        self.assertEqual(records[1][0], 4)
        self.assertIsNotNone(records[1][2])
        with self.assertRaises(ValueError):
            parse_ticket_csv(b"customer_name,instruction\n" + b"Ana,hello\n" * 1001)


if __name__ == "__main__":
    unittest.main()
