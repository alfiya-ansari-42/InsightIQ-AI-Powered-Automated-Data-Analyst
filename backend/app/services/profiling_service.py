
import pandas as pd
from pathlib import Path


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

UPLOAD_DIR = BASE_DIR / "uploads"


# --------------------------------------------------
# LOAD DATASET
# --------------------------------------------------

def load_dataset(dataset_id: str):

    print("\n========== DATASET LOADING ==========")

    print("Dataset ID:", dataset_id)
    print("Upload directory:", UPLOAD_DIR.resolve())
    print("Directory exists:", UPLOAD_DIR.exists())

    if not UPLOAD_DIR.exists():
        raise FileNotFoundError(
            f"Upload directory does not exist: {UPLOAD_DIR}"
        )

    print("Available files:", [
        file.name for file in UPLOAD_DIR.iterdir()
    ])

    files = list(UPLOAD_DIR.glob(f"{dataset_id}.*"))

    if not files:
        raise FileNotFoundError(
            f"Dataset not found: {dataset_id}"
        )

    file_path = files[0]

    print("Selected file:", file_path.name)

    extension = file_path.suffix.lower()

    try:

        if extension == ".csv":
            df = pd.read_csv(file_path)

        elif extension in [".xlsx", ".xls"]:
            df = pd.read_excel(file_path)

        else:
            raise ValueError("Unsupported dataset format.")

    except Exception as error:
        raise ValueError(
            f"Unable to load dataset: {str(error)}"
        )

    print("Dataset loaded successfully!")
    print("Shape:", df.shape)

    return df


# --------------------------------------------------
# DATASET PROFILING
# --------------------------------------------------

def profile_dataset(dataset_id: str):

    df = load_dataset(dataset_id)

    total_rows, total_columns = df.shape

    # Dataset-level information

    missing_cells = int(df.isnull().sum().sum())

    total_cells = total_rows * total_columns

    duplicate_rows = int(df.duplicated().sum())

    column_profiles = {}

    # --------------------------------------------------
    # COLUMN-WISE ANALYSIS
    # --------------------------------------------------

    for column in df.columns:

        series = df[column]

        missing_count = int(series.isnull().sum())

        unique_count = int(series.nunique())

        profile = {

            "data_type": str(series.dtype),

            "missing_count": missing_count,

            "missing_percentage": round(
                missing_count / total_rows * 100, 2
            ) if total_rows else 0,

            "unique_count": unique_count,

            "unique_percentage": round(
                unique_count / total_rows * 100, 2
            ) if total_rows else 0,

            "sample_values": [
                str(value)
                for value in series.dropna().head(5).tolist()
            ]

        }

        # --------------------------------------------------
        # NUMERICAL ANALYSIS
        # --------------------------------------------------

        if pd.api.types.is_numeric_dtype(series):

            numeric = series.dropna()

            if not numeric.empty:

                q1 = numeric.quantile(0.25)

                q3 = numeric.quantile(0.75)

                iqr = q3 - q1

                lower_bound = q1 - 1.5 * iqr

                upper_bound = q3 + 1.5 * iqr

                outliers = numeric[
                    (numeric < lower_bound) |
                    (numeric > upper_bound)
                ]

                profile["statistics"] = {

                    "mean": round(float(numeric.mean()), 2),

                    "median": round(float(numeric.median()), 2),

                    "std": round(float(numeric.std()), 2),

                    "min": float(numeric.min()),

                    "max": float(numeric.max()),

                    "q1": float(q1),

                    "q3": float(q3),

                    "outlier_count": int(len(outliers))

                }

        # --------------------------------------------------
        # CATEGORICAL ANALYSIS
        # --------------------------------------------------

        else:

            top_values = series.value_counts().head(10)

            profile["top_values"] = {

                str(key): int(value)

                for key, value in top_values.items()

            }

        column_profiles[column] = profile

    # --------------------------------------------------
    # FINAL PROFILING RESPONSE
    # --------------------------------------------------

    result = {

        "dataset_id": dataset_id,

        "overview": {

            "total_rows": total_rows,

            "total_columns": total_columns,

            "total_cells": total_cells,

            "missing_cells": missing_cells,

            "missing_percentage": round(
                missing_cells / total_cells * 100, 2
            ) if total_cells else 0,

            "duplicate_rows": duplicate_rows,

            "memory_usage_mb": round(
                df.memory_usage(deep=True).sum() / (1024 ** 2), 2
            )

        },

        "column_profiles": column_profiles

    }

    print("\nProfiling completed successfully!")

    return result
