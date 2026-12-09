
import pandas as pd

from app.services.profiling_service import load_dataset


COLUMN_ALIASES = {
    "revenue": [
        "revenue", "sales_amount", "total_sales",
        "total_revenue", "sales_value", "amount"
    ],
    "unit_price": [
        "unit_price", "selling_price", "price_per_unit"
    ],
    "unit_cost": [
        "unit_cost", "cost_per_unit", "purchase_price"
    ],
    "quantity": [
        "quantity", "units_sold", "units", "volume"
    ],
    "status": [
        "order_status", "status", "transaction_status"
    ],
}


def normalize_name(name):
    return (
        str(name).strip().lower()
        .replace(" ", "_")
        .replace("-", "_")
    )


def find_column(df, aliases):
    normalized_columns = {
        normalize_name(column): column
        for column in df.columns
    }

    for alias in aliases:
        if alias in normalized_columns:
            return normalized_columns[alias]

    for normalized, original in normalized_columns.items():
        if any(alias in normalized for alias in aliases):
            return original

    return None


def get_numeric_series(df, column):
    return pd.to_numeric(df[column], errors="coerce")


def calculate_kpis(dataset_id: str):

    df = load_dataset(dataset_id)

    if df.empty:
        raise ValueError("Dataset is empty.")

    revenue_col = find_column(df, COLUMN_ALIASES["revenue"])
    price_col = find_column(df, COLUMN_ALIASES["unit_price"])
    cost_col = find_column(df, COLUMN_ALIASES["unit_cost"])
    quantity_col = find_column(df, COLUMN_ALIASES["quantity"])
    status_col = find_column(df, COLUMN_ALIASES["status"])

    kpis = []
    unavailable = []

    def add_kpi(
        name,
        value,
        formula,
        description,
        unit="",
        display_format="number",
        category="general",
    ):
        if value is None or pd.isna(value):
            return

        # Prevent duplicate KPI names.
        if any(kpi["name"] == name for kpi in kpis):
            return

        kpis.append({
            "name": name,
            "value": round(float(value), 2),
            "unit": unit,
            "format": display_format,
            "category": category,
            "description": description,
            "formula": formula,
        })

    def unavailable_kpi(name, reason):
        unavailable.append({
            "name": name,
            "reason": reason,
        })

    # --------------------------------------------------
    # 1. TOTAL REVENUE
    # --------------------------------------------------

    if revenue_col:
        revenue = get_numeric_series(df, revenue_col)

        add_kpi(
            "Total Revenue",
            revenue.sum(),
            f"SUM({revenue_col})",
            "Total recorded revenue across available records.",
            "EUR",
            "currency",
            "financial",
        )
    else:
        unavailable_kpi(
            "Total Revenue",
            "No recognizable revenue column was found.",
        )

    # --------------------------------------------------
    # 2. TOTAL UNITS
    # --------------------------------------------------

    if quantity_col:
        quantity = get_numeric_series(df, quantity_col)

        add_kpi(
            "Total Units",
            quantity.sum(),
            f"SUM({quantity_col})",
            "Total recorded quantity across available records.",
            "units",
            "number",
            "operational",
        )
    else:
        unavailable_kpi(
            "Total Units",
            "No recognizable quantity column was found.",
        )

    # --------------------------------------------------
    # 3. AVERAGE SELLING PRICE
    # --------------------------------------------------

    if price_col:
        prices = get_numeric_series(df, price_col).dropna()

        if not prices.empty:
            add_kpi(
                "Average Unit Price",
                prices.mean(),
                f"MEAN({price_col})",
                "Arithmetic average of recorded unit prices.",
                "EUR",
                "currency",
                "financial",
            )
        else:
            unavailable_kpi(
                "Average Unit Price",
                "The price column contains no valid numeric values.",
            )

    elif revenue_col and quantity_col:
        revenue = get_numeric_series(df, revenue_col)
        quantity = get_numeric_series(df, quantity_col)

        valid = revenue.notna() & quantity.notna()
        total_units = quantity[valid].sum()

        if total_units != 0:
            add_kpi(
                "Average Selling Price",
                revenue[valid].sum() / total_units,
                f"SUM({revenue_col}) / SUM({quantity_col})",
                "Revenue divided by total recorded quantity.",
                "EUR",
                "currency",
                "financial",
            )
        else:
            unavailable_kpi(
                "Average Selling Price",
                "Total valid quantity is zero.",
            )
    else:
        unavailable_kpi(
            "Average Selling Price",
            "Price, or both revenue and quantity, are required.",
        )

    # --------------------------------------------------
    # 4 & 5. DISTINCT CATEGORICAL VALUES
    # --------------------------------------------------

    numeric_columns = set(
        df.select_dtypes(include="number").columns
    )

    categorical_columns = [
        column
        for column in df.columns
        if column not in numeric_columns
        and df[column].nunique(dropna=True) > 1
    ]

    preferred_columns = [
        column
        for column in categorical_columns
        if any(
            word in normalize_name(column)
            for word in [
                "product", "category", "customer",
                "region", "department", "type",
                "segment", "country", "city"
            ]
        )
    ]

    remaining_columns = [
        column
        for column in categorical_columns
        if column not in preferred_columns
    ]

    selected_columns = (preferred_columns + remaining_columns)[:2]

    for column in selected_columns:
        unique_count = int(df[column].nunique(dropna=True))

        label = (
            f"Unique {str(column).replace('_', ' ').title()}"
        )

        add_kpi(
            label,
            unique_count,
            f"COUNT(DISTINCT {column})",
            f"Number of distinct values in {column}.",
            "categories",
            "number",
            "diversity",
        )

    # --------------------------------------------------
    # ESTIMATED GROSS PROFIT AND GROSS MARGIN
    # --------------------------------------------------

    if revenue_col and cost_col and quantity_col:
        revenue = get_numeric_series(df, revenue_col)
        unit_cost = get_numeric_series(df, cost_col)
        quantity = get_numeric_series(df, quantity_col)

        valid = (
            revenue.notna()
            & unit_cost.notna()
            & quantity.notna()
        )

        total_revenue = revenue[valid].sum()
        total_cost = (unit_cost[valid] * quantity[valid]).sum()
        gross_profit = total_revenue - total_cost

        add_kpi(
            "Estimated Gross Profit",
            gross_profit,
            f"SUM({revenue_col}) - SUM({cost_col} * {quantity_col})",
            "Estimated revenue after subtracting estimated product costs.",
            "EUR",
            "currency",
            "financial",
        )

        if total_revenue != 0:
            add_kpi(
                "Estimated Gross Margin",
                (gross_profit / total_revenue) * 100,
                "(Gross Profit / Revenue) * 100",
                "Estimated gross profit as a percentage of revenue.",
                "%",
                "percentage",
                "financial",
            )

    # --------------------------------------------------
    # ADDITIONAL NUMERIC KPI FALLBACKS
    # --------------------------------------------------

    numeric_candidates = [
        column
        for column in df.select_dtypes(include="number").columns
        if column not in [
            revenue_col,
            quantity_col,
            price_col,
            cost_col,
        ]
    ]

    for column in numeric_candidates:
        if len(kpis) >= 5:
            break

        values = get_numeric_series(df, column).dropna()

        if values.empty:
            continue

        add_kpi(
            f"Average {str(column).replace('_', ' ').title()}",
            values.mean(),
            f"MEAN({column})",
            f"Average recorded value for {column}.",
            "",
            "number",
            "statistical",
        )

    # --------------------------------------------------
    # GENERIC DATASET KPI FALLBACKS
    # These guarantee five KPIs for any non-empty dataset.
    # --------------------------------------------------

    total_cells = df.shape[0] * df.shape[1]

    missing_percentage = (
        (df.isna().sum().sum() / total_cells) * 100
        if total_cells > 0
        else 0
    )

    generic_kpis = [
        (
            "Total Records",
            len(df),
            "COUNT(ROWS)",
            "Total number of records in the dataset.",
            "records",
            "general",
        ),
        (
            "Total Columns",
            len(df.columns),
            "COUNT(COLUMNS)",
            "Total number of columns in the dataset.",
            "columns",
            "general",
        ),
        (
            "Duplicate Rows",
            int(df.duplicated().sum()),
            "COUNT(DUPLICATE ROWS)",
            "Number of completely duplicated records.",
            "rows",
            "quality",
        ),
        (
            "Missing Values",
            missing_percentage,
            "MISSING CELLS / TOTAL CELLS * 100",
            "Percentage of missing cells across the dataset.",
            "%",
            "quality",
        ),
        (
            "Numeric Columns",
            len(df.select_dtypes(include="number").columns),
            "COUNT(NUMERIC COLUMNS)",
            "Number of columns containing numeric data.",
            "columns",
            "general",
        ),
    ]

    for (
        name,
        value,
        formula,
        description,
        unit,
        category,
    ) in generic_kpis:

        if len(kpis) >= 5:
            break

        add_kpi(
            name,
            value,
            formula,
            description,
            unit,
            "number",
            category,
        )

    # --------------------------------------------------
    # RETURN RESPONSE
    # --------------------------------------------------

    final_kpis = kpis[:5]

    return {
        "success": True,
        "dataset_id": dataset_id,
        "dataset_overview": {
            "total_rows": int(len(df)),
            "total_columns": int(len(df.columns)),
        },
        "detected_columns": {
            "revenue": revenue_col,
            "unit_price": price_col,
            "unit_cost": cost_col,
            "quantity": quantity_col,
            "status": status_col,
        },
        "kpi_count": len(final_kpis),
        "kpis": final_kpis,
        "unavailable_kpis": unavailable,
        "message": "KPI calculation completed successfully.",
    }
