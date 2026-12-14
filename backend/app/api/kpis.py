
from fastapi import APIRouter, HTTPException

from app.services.kpi_service import calculate_kpis


router = APIRouter(
    prefix="/api/datasets",
    tags=["KPI Engine"]
)


@router.get("/{dataset_id}/kpis")
def get_dataset_kpis(dataset_id: str):

    try:

        return calculate_kpis(dataset_id)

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
            detail=f"KPI calculation failed: {str(error)}"
        )
