
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.dataset_service import process_dataset
from app.schemas.dataset_schema import DatasetUploadResponse

router = APIRouter(
    prefix="/api/datasets",
    tags=["Dataset Management"]
)


@router.post(
    "/upload",
    response_model=DatasetUploadResponse
)
async def upload_dataset(
    file: UploadFile = File(...)
):

    try:
        file_bytes = await file.read()

        result = process_dataset(
            file_bytes=file_bytes,
            filename=file.filename or ""
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()
