
import pandas as pd
import uuid
from io import BytesIO
from pathlib import Path

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 50 * 1024 * 1024


def process_dataset(file_bytes: bytes, filename: str):

    if len(file_bytes) > MAX_FILE_SIZE:
        raise ValueError("File size exceeds 50 MB limit.")

    extension = Path(filename).suffix.lower()

    if extension not in [".csv", ".xlsx", ".xls"]:
        raise ValueError("Unsupported file format.")

    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    file_buffer = BytesIO(file_bytes)

    try:
        if extension == ".csv":
            try:
                df = pd.read_csv(file_buffer, encoding="utf-8-sig")
            except UnicodeDecodeError:
                file_buffer.seek(0)
                df = pd.read_csv(file_buffer, encoding="latin1")

        else:
            df = pd.read_excel(file_buffer)

    except Exception as error:
        raise ValueError(
            f"Unable to read dataset: {str(error)}"
        )

    if df.empty:
        raise ValueError("Dataset contains no records.")

    if len(df.columns) == 0:
        raise ValueError("Dataset contains no columns.")

    if not df.columns.is_unique:
        raise ValueError("Dataset contains duplicate column names.")

    dataset_id = str(uuid.uuid4())

    saved_path = UPLOAD_DIR / f"{dataset_id}{extension}"
    saved_path.write_bytes(file_bytes)

    return {
        "success": True,
        "dataset_id": dataset_id,
        "filename": filename,
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": df.columns.tolist(),
        "data_types": {
            column: str(dtype)
            for column, dtype in df.dtypes.items()
        },
        "preview": (
            df.head(10)
            .astype(object)
            .where(pd.notna(df.head(10)), None)
            .to_dict(orient="records")
        ),
        "message": "Dataset uploaded successfully."
    }
