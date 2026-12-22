
from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.sql import func

from app.database import Base


class Ticket(Base):
    __tablename__ = "tickets"

    ticket_id = Column(String(36), primary_key=True, index=True)

    customer_name = Column(String(100), nullable=False)

    instruction = Column(Text, nullable=False)

    category = Column(String(100), nullable=True)

    urgency = Column(String(30), nullable=True)

    urgency_reason = Column(String(255), nullable=True)

    status = Column(String(30), default="Open")

    cluster_id = Column(String(100), nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )
