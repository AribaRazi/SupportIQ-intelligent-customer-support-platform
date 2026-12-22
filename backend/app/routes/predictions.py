from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.classification import (
    predict_category,
    # predict_intent
)

from app.services.urgency import rule_based_urgency
# from app.services.clustering import get_cluster_summary

router = APIRouter()


class TicketInput(BaseModel):
    instruction: str = Field(
        ...,
        min_length=3,
        description="Customer support message"
    )

@router.post("/category")
def category_prediction(data: TicketInput):

    try:
        prediction = predict_category(data.instruction)

        return {
            "category": prediction
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.post("/all")
def all_predictions(data: TicketInput):

    try:
        category = predict_category(data.instruction)
        # intent = predict_intent(data.instruction)
        urgency = rule_based_urgency(data.instruction)
        # print("predictions.py ",category)
        return {
            "instruction": data.instruction,
            "category": category,
            # "intent": intent,
            "urgency": urgency["urgency"],
            "urgency_reason": urgency["reason"],
            "matched_keywords": urgency["matched_keywords"]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# @router.get("/clusters")
# def cluster_summary():

#     return get_cluster_summary()
