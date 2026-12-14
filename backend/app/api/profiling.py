
from fastapi import APIRouter, HTTPException

from app.services.profiling_service import profile_dataset

router = APIRouter(
    prefix="/api/datasets",
    tags=["Data Profiling"]
)


@router.get("/{dataset_id}/profile")
async def get_dataset_profile(dataset_id: str):

    try:
        result = profile_dataset(dataset_id)
        return result

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Profiling failed: {str(error)}"
        )
