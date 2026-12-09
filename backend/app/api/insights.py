
from fastapi import APIRouter, HTTPException

from app.services.insights_service import (
    generate_business_insights
)


router = APIRouter(
    prefix="/api/datasets",
    tags=["AI Business Insights"]
)


@router.get("/{dataset_id}/insights")
def get_business_insights(dataset_id: str):

    try:

        return generate_business_insights(dataset_id)

    except FileNotFoundError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"AI insights generation failed: {str(error)}"
        )
