# from fastapi import APIRouter, HTTPException
# from pydantic import BaseModel, Field
# from uuid import uuid4

# from app.services.classification import (
#     predict_category,
#     # predict_intent
# )

# from app.services.urgency import rule_based_urgency

# router = APIRouter()

# # Temporary storage.
# # We will replace this with PostgreSQL later.
# tickets = {}


# class TicketCreate(BaseModel):

#     customer_name: str = Field(..., min_length=1)
#     instruction: str = Field(..., min_length=3)


# @router.post("/create")
# def create_ticket(data: TicketCreate):

#     try:
#         ticket_id = str(uuid4())

#         category = predict_category(data.instruction)
#         # intent = predict_intent(data.instruction)
#         urgency = rule_based_urgency(data.instruction)

#         ticket = {
#             "ticket_id": ticket_id,
#             "customer_name": data.customer_name,
#             "instruction": data.instruction,
#             "category": category,
#             # "intent": intent,
#             "urgency": urgency["urgency"],
#             "urgency_reason": urgency["reason"],
#             "status": "Open"
#         }

#         tickets[ticket_id] = ticket

#         return {
#             "message": "Ticket created successfully",
#             "ticket": ticket
#         }

#     except Exception as e:
#         raise HTTPException(
#             status_code=500,
#             detail=str(e)
#         )


# @router.get("/")
# def get_all_tickets():

#     return {
#         "total_tickets": len(tickets),
#         "tickets": list(tickets.values())
#     }


# @router.get("/{ticket_id}")
# def get_ticket(ticket_id: str):

#     ticket = tickets.get(ticket_id)

#     if ticket is None:
#         raise HTTPException(
#             status_code=404,
#             detail="Ticket not found"
#         )

#     return ticket



from fastapi import APIRouter, HTTPException, Depends, Request
from starlette.concurrency import run_in_threadpool
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.sql import func
from uuid import uuid4
from typing import Optional

from app.database import get_db, Base
from app.models.ticket import Ticket

from app.services.classification import predict_category
from app.services.urgency import rule_based_urgency
from app.services.ticket_csv import MAX_CSV_BYTES, parse_ticket_csv


router = APIRouter()


# -------------------------------
# Pydantic Schemas
# -------------------------------

class TicketCreate(BaseModel):
    customer_name: str = Field(..., min_length=1)
    instruction: str = Field(..., min_length=3)


class TicketUpdate(BaseModel):
    status: Optional[str] = None
    urgency: Optional[str] = None


# -------------------------------
# CREATE TICKET
# -------------------------------

@router.post("/create")
def create_ticket(
    data: TicketCreate,
    db: Session = Depends(get_db)
):

    try:
        ticket_id = str(uuid4())

        # ML category prediction
        category = predict_category(data.instruction)

        # Rule-based urgency prediction
        urgency = rule_based_urgency(data.instruction)

        new_ticket = Ticket(
            ticket_id=ticket_id,
            customer_name=data.customer_name,
            instruction=data.instruction,
            category=category,
            urgency=urgency["urgency"],
            urgency_reason=urgency["reason"],
            status="Open"
        )

        db.add(new_ticket)
        db.commit()
        db.refresh(new_ticket)

        return {
            "message": "Ticket created successfully",
            "ticket": {
                "ticket_id": new_ticket.ticket_id,
                "customer_name": new_ticket.customer_name,
                "instruction": new_ticket.instruction,
                "category": new_ticket.category,
                "urgency": new_ticket.urgency,
                "urgency_reason": new_ticket.urgency_reason,
                "status": new_ticket.status
            }
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


def import_ticket_records(records, db: Session):
    successful = 0
    failures = []
    for row_number, data, error in records:
        if error:
            failures.append({"row": row_number, "reason": error})
            continue
        try:
            # The existing creation flow handles prediction, persistence and rollback.
            create_ticket(TicketCreate(**data), db)
            successful += 1
        except HTTPException:
            failures.append({"row": row_number, "reason": "Ticket creation failed. Check the backend and retry this row."})
    return {"successful": successful, "failed": len(failures), "failures": failures}


@router.post("/bulk")
async def bulk_upload_tickets(request: Request, db: Session = Depends(get_db)):
    content_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if content_type not in ("text/csv", "application/csv"):
        raise HTTPException(status_code=415, detail="Upload a CSV file using text/csv.")
    content = bytearray()
    async for chunk in request.stream():
        if len(content) + len(chunk) > MAX_CSV_BYTES:
            raise HTTPException(status_code=413, detail="CSV files must be 2 MB or smaller.")
        content.extend(chunk)
    try:
        records = parse_ticket_csv(bytes(content))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return await run_in_threadpool(import_ticket_records, records, db)


# -------------------------------
# GET ALL TICKETS
# -------------------------------

@router.get("/")
def get_all_tickets(db: Session = Depends(get_db)):

    all_tickets = db.query(Ticket).order_by(
        Ticket.created_at.desc()
    ).all()

    return {
        "total_tickets": len(all_tickets),
        "tickets": all_tickets
    }


# -------------------------------
# GET SINGLE TICKET
# -------------------------------

@router.get("/{ticket_id}")
def get_ticket(
    ticket_id: str,
    db: Session = Depends(get_db)
):

    ticket = db.query(Ticket).filter(
        Ticket.ticket_id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    return ticket


# -------------------------------
# UPDATE TICKET
# -------------------------------

@router.patch("/{ticket_id}")
def update_ticket(
    ticket_id: str,
    data: TicketUpdate,
    db: Session = Depends(get_db)
):

    ticket = db.query(Ticket).filter(
        Ticket.ticket_id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(ticket, field, value)

    db.commit()
    db.refresh(ticket)

    return {
        "message": "Ticket updated successfully",
        "ticket": ticket
    }


# -------------------------------
# DELETE TICKET
# -------------------------------

@router.delete("/{ticket_id}")
def delete_ticket(
    ticket_id: str,
    db: Session = Depends(get_db)
):

    ticket = db.query(Ticket).filter(
        Ticket.ticket_id == ticket_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )

    db.delete(ticket)
    db.commit()

    return {
        "message": "Ticket deleted successfully",
        "ticket_id": ticket_id
    }
