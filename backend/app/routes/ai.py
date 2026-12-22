from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.rag_service import generate_rag_response

router = APIRouter()


class TicketQuery(BaseModel):
    instruction: str = Field(..., min_length=3)


@router.post("/suggest-response")
def suggest_response(data: TicketQuery):

    try:
        result = generate_rag_response(data.instruction)

        return {
            "message": "AI response generated successfully",
            "ticket": data.instruction,
            "suggested_response": result["answer"],
            "sources": result["sources"]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))