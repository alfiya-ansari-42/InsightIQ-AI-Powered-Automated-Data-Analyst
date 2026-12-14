
from fastapi import APIRouter, HTTPException

from app.services.analytics_service import analyze_dataset


router = APIRouter(
    prefix="/api/datasets",
    tags=["Automated Analytics"]
)


@router.get("/{dataset_id}/analytics")
def get_dataset_analytics(dataset_id: str):

    try:

        result = analyze_dataset(dataset_id)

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
            detail=f"Analytics failed: {str(error)}"
        )
