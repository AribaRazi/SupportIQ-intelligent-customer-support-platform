
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional


class TicketCreate(BaseModel):
    instruction: str = Field(min_length=3, max_length=5000)


class TicketUpdate(BaseModel):
    status: Optional[str] = None
    urgency: Optional[str] = None


class TicketResponse(BaseModel):
    id: int
    instruction: str
    category: Optional[str]
    urgency: Optional[str]
    urgency_reason: Optional[str]
    status: str
    cluster_id: Optional[int]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
