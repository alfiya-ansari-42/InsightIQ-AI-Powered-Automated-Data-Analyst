
import pandas as pd

from app.services.profiling_service import load_dataset


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MAX_CATEGORIES = 15
MAX_NUMERIC_COLUMNS = 20


# --------------------------------------------------
# DATE PARSING HELPER
# --------------------------------------------------

def parse_dates(series):
    """
    Parse dates safely, including columns containing
    mixed date formats.
    """
    return pd.to_datetime(
        series,
        format="mixed",
        errors="coerce"
    )


# --------------------------------------------------
# COLUMN TYPE DETECTION
# --------------------------------------------------

def detect_column_types(df):

    numeric_columns = []
    categorical_columns = []
    date_columns = []

    for column in df.columns:

        series = df[column]

        # Numeric columns
        if pd.api.types.is_numeric_dtype(series):

            numeric_columns.append(column)

        # Existing datetime columns or date-like column names
        elif (
            pd.api.types.is_datetime64_any_dtype(series)
            or "date" in column.lower()
            or "time" in column.lower()
        ):

            date_columns.append(column)

        else:

            if series.notna().any():

                parsed = parse_dates(series)

                valid_ratio = parsed.notna().mean()

                if valid_ratio >= 0.8:

                    date_columns.append(column)

                elif series.nunique() <= min(
                    100,
                    max(20, len(df) // 2)
                ):

                    categorical_columns.append(column)

    return {
        "numeric": numeric_columns,
        "categorical": categorical_columns,
        "date": date_columns
    }


# --------------------------------------------------
# NUMERICAL STATISTICS
# --------------------------------------------------

def calculate_numeric_statistics(
    df,
    numeric_columns
):

    results = {}

    for column in numeric_columns[:MAX_NUMERIC_COLUMNS]:

        series = pd.to_numeric(
            df[column],
            errors="coerce"
        ).dropna()

        if series.empty:
            continue

        results[column] = {

            "count": int(series.count()),

            "mean": round(float(series.mean()), 2),

            "median": round(float(series.median()), 2),

            "std": round(float(series.std()), 2),

            "min": round(float(series.min()), 2),

            "max": round(float(series.max()), 2),

            "sum": round(float(series.sum()), 2),

            "q1": round(float(series.quantile(0.25)), 2),

            "q3": round(float(series.quantile(0.75)), 2)

        }

    return results


# --------------------------------------------------
# CATEGORICAL ANALYSIS
# --------------------------------------------------

def calculate_categorical_analysis(
    df,
    categorical_columns
):

    results = {}

    for column in categorical_columns:

        counts = (
            df[column]
            .fillna("Missing")
            .astype(str)
            .value_counts()
            .head(MAX_CATEGORIES)
        )

        results[column] = {

            "categories": [

                {
                    "name": str(category),
                    "count": int(count)
                }

                for category, count in counts.items()

            ],

            "unique_count": int(
                df[column].nunique()
            ),

            "missing_count": int(
                df[column].isna().sum()
            )

        }

    return results


# --------------------------------------------------
# CORRELATION ANALYSIS
# --------------------------------------------------

def calculate_correlations(
    df,
    numeric_columns
):

    if len(numeric_columns) < 2:
        return []

    numeric_df = df[
        numeric_columns[:MAX_NUMERIC_COLUMNS]
    ].apply(
        pd.to_numeric,
        errors="coerce"
    )

    correlation_matrix = numeric_df.corr(
        method="pearson"
    )

    results = []

    for i, column_a in enumerate(
        correlation_matrix.columns
    ):

        for column_b in correlation_matrix.columns[i + 1:]:

            value = correlation_matrix.loc[
                column_a,
                column_b
            ]

            if pd.notna(value):

                results.append({

                    "column_1": column_a,

                    "column_2": column_b,

                    "correlation": round(
                        float(value),
                        3
                    )

                })

    results.sort(
        key=lambda item: abs(
            item["correlation"]
        ),
        reverse=True
    )

    return results[:30]


# --------------------------------------------------
# DIMENSION ANALYSIS
# --------------------------------------------------

def calculate_dimension_analysis(
    df,
    numeric_columns,
    categorical_columns
):

    results = {}

    for dimension in categorical_columns[:10]:

        results[dimension] = {}

        for measure in numeric_columns[:10]:

            grouped = (

                df.groupby(
                    dimension,
                    dropna=False
                )[measure]

                .agg([
                    "sum",
                    "mean",
                    "count"
                ])

                .sort_values(
                    "sum",
                    ascending=False
                )

                .head(MAX_CATEGORIES)

            )

            results[dimension][measure] = [

                {

                    "category": (
                        str(category)
                        if pd.notna(category)
                        else "Missing"
                    ),

                    "sum": round(
                        float(row["sum"]),
                        2
                    ),

                    "mean": round(
                        float(row["mean"]),
                        2
                    ),

                    "count": int(
                        row["count"]
                    )

                }

                for category, row in grouped.iterrows()

            ]

    return results


# --------------------------------------------------
# TIME-SERIES AGGREGATION STRATEGY
# --------------------------------------------------

def choose_time_aggregation(column):

    name = column.lower()

    non_additive_keywords = [

        "price",
        "cost",
        "rate",
        "ratio",
        "percentage",
        "percent",
        "margin",
        "average",
        "mean",
        "score",
        "rating",
        "temperature",
        "age",
        "duration",
        "weight",
        "height"

    ]

    additive_keywords = [

        "revenue",
        "sales",
        "quantity",
        "units",
        "profit",
        "amount",
        "total",
        "volume",
        "count"

    ]

    # Values that should generally be averaged
    if any(
        keyword in name
        for keyword in non_additive_keywords
    ):

        return "mean"

    # Values that can generally be summed
    if any(
        keyword in name
        for keyword in additive_keywords
    ):

        return "sum"

    # Conservative default
    return "mean"


# --------------------------------------------------
# TIME-SERIES ANALYSIS
# --------------------------------------------------

def calculate_time_analysis(
    df,
    date_columns,
    numeric_columns
):

    results = {}

    for date_column in date_columns:

        dates = parse_dates(
            df[date_column]
        )

        valid_mask = dates.notna()

        if not valid_mask.any():
            continue

        results[date_column] = {}

        for measure in numeric_columns[:10]:

            temporary_df = pd.DataFrame({

                "date": dates[valid_mask],

                "value": pd.to_numeric(
                    df.loc[valid_mask, measure],
                    errors="coerce"
                )

            }).dropna()

            if temporary_df.empty:
                continue

            aggregation = choose_time_aggregation(
                measure
            )

            monthly = (
                temporary_df
                .set_index("date")["value"]
                .resample("ME")
            )

            if aggregation == "mean":

                monthly = monthly.mean()

            else:

                monthly = monthly.sum()

            monthly = monthly.dropna()

            results[date_column][measure] = [

                {

                    "period": period.strftime("%Y-%m"),

                    "value": round(
                        float(value),
                        2
                    )

                }

                for period, value in monthly.items()

            ]

    return results


# --------------------------------------------------
# COMPLETE DATASET ANALYSIS
# --------------------------------------------------

def analyze_dataset(dataset_id: str):

    df = load_dataset(dataset_id)

    if df.empty:

        raise ValueError(
            "Dataset is empty."
        )

    # 1. Detect column types

    column_types = detect_column_types(df)

    numeric_columns = column_types["numeric"]

    categorical_columns = column_types["categorical"]

    date_columns = column_types["date"]

    # 2. Numerical statistics

    numerical_statistics = calculate_numeric_statistics(
        df,
        numeric_columns
    )

    # 3. Categorical analysis

    categorical_analysis = calculate_categorical_analysis(
        df,
        categorical_columns
    )

    # 4. Correlation analysis

    correlations = calculate_correlations(
        df,
        numeric_columns
    )

    # 5. Dimension analysis

    dimension_analysis = calculate_dimension_analysis(
        df,
        numeric_columns,
        categorical_columns
    )

    # 6. Time-series analysis

    time_analysis = calculate_time_analysis(
        df,
        date_columns,
        numeric_columns
    )

    # 7. Return complete analytics

    return {

        "success": True,

        "dataset_id": dataset_id,

        "dataset_overview": {

            "total_rows": int(df.shape[0]),

            "total_columns": int(df.shape[1])

        },

        "detected_column_types": column_types,

        "numerical_statistics": numerical_statistics,

        "categorical_analysis": categorical_analysis,

        "correlations": correlations,

        "dimension_analysis": dimension_analysis,

        "time_series_analysis": time_analysis,

        "message": (
            "Dataset analytics completed successfully."
        )

    }
