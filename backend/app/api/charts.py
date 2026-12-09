
from fastapi import APIRouter, HTTPException

from app.services.chart_service import (
    generate_chart_recommendations
)


router = APIRouter(
    prefix="/api/datasets",
    tags=["Dynamic Charts"]
)


@router.get("/{dataset_id}/charts")
def get_dataset_charts(dataset_id: str):

    try:

        result = generate_chart_recommendations(
            dataset_id
        )

        return result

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
            detail=f"Chart generation failed: {str(error)}"
        )
