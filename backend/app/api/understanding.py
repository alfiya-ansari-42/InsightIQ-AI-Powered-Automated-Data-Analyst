
from fastapi import APIRouter, HTTPException

from app.services.understanding_service import understand_dataset

router = APIRouter(
    prefix="/api/datasets",
    tags=["AI Dataset Understanding"]
)


@router.get("/{dataset_id}/understanding")
def get_dataset_understanding(dataset_id: str):

    try:

        return understand_dataset(dataset_id)

    except FileNotFoundError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
