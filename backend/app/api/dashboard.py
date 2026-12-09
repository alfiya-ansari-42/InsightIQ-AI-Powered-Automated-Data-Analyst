
from fastapi import APIRouter, HTTPException

from app.services.dashboard_service import generate_dashboard

router = APIRouter(
    prefix="/api/datasets",
    tags=["Dashboard"]
)


@router.get("/{dataset_id}/dashboard")
def get_dashboard(dataset_id: str):

    try:
        return generate_dashboard(dataset_id)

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
            detail=f"Dashboard generation failed: {str(error)}"
        )
