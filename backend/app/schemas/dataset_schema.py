
from pydantic import BaseModel
from typing import Any


class DatasetUploadResponse(BaseModel):
    success: bool
    dataset_id: str
    filename: str
    rows: int
    columns: int
    column_names: list[str]
    data_types: dict[str, str]
    preview: list[dict[str, Any]]
    message: str
