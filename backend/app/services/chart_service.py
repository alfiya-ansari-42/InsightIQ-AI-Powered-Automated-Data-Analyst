
import re

import numpy as np
import pandas as pd

from app.services.profiling_service import load_dataset
from app.services.analytics_service import analyze_dataset
from app.services.understanding_service import understand_dataset
from app.services.kpi_service import calculate_kpis


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MAX_CHARTS = 15
MAX_FILTERS = 10
MAX_CATEGORIES = 15
MAX_SCATTER_POINTS = 500
MAX_SCATTER_CHARTS = 3

# Balanced chart selection quotas
CHART_LIMITS = {
    "time_series": 4,
    "dimension": 5,
    "scatter": 3,
    "bubble": 1,
    "distribution": 2,
    "correlation": 1
}

SUPPORTED_CHARTS = {
    "bar",
    "horizontal_bar",
    "line",
    "area",
    "pie",
    "donut",
    "scatter",
    "bubble",
    "heatmap"
}

# These types can appear in AI recommendations even if
# the current frontend does not render them yet.
RECOMMENDATION_CHART_TYPES = {
    "bar",
    "horizontal_bar",
    "stacked_bar",
    "line",
    "area",
    "pie",
    "donut",
    "scatter",
    "heatmap",
    "histogram",
    "box_plot",
    "map"
}


# --------------------------------------------------
# CHART TYPE NORMALIZATION
# --------------------------------------------------

def normalize_chart_type(value):

    if not isinstance(value, str):
        return None

    text = re.sub(r"\s+", " ", value.lower().strip())

    # Check more specific chart types first.
    patterns = [
        (r"\bstacked\s+bar\b", "stacked_bar"),
        (r"\bhorizontal\s+bar\b", "horizontal_bar"),
        (r"\bbox\s+plot\b|\bboxplot\b", "box_plot"),
        (r"\bhistogram\b", "histogram"),
        (r"\bscatter\s+plot\b|\bscatter\s+chart\b", "scatter"),
        (r"\bheat\s*map\b", "heatmap"),
        (r"\bdoughnut\b|\bdonut\b", "donut"),
        (r"\bpie\s+chart\b", "pie"),
        (r"\barea\s+chart\b", "area"),
        (r"\bline\s+chart\b|\btrend\s+chart\b|\btime\s+series\b", "line"),
        (r"\bcolumn\s+chart\b|\bbar\s+chart\b|\bbar\s+graph\b", "bar"),
        (r"\bmap\b", "map")
    ]

    for pattern, chart_type in patterns:
        if re.search(pattern, text):
            return chart_type

    return None


# --------------------------------------------------
# COLUMN UNDERSTANDING
# --------------------------------------------------

def get_column_understanding(understanding):

    columns = understanding.get("columns", [])

    result = {}

    for column in columns:

        name = column.get("column_name")

        if name:
            result[name] = column

    return result


# --------------------------------------------------
# AGGREGATION SELECTION
# --------------------------------------------------

def select_aggregation(column):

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

    if any(keyword in name for keyword in non_additive_keywords):
        return "mean"

    if any(keyword in name for keyword in additive_keywords):
        return "sum"

    return "mean"


def get_aggregation_label(aggregation):

    labels = {
        "sum": "Total",
        "mean": "Average",
        "count": "Count"
    }

    return labels.get(aggregation, "Value")


# --------------------------------------------------
# CHART FACTORY
# --------------------------------------------------

def make_chart(
    chart_id,
    title,
    description,
    chart_type,
    x_axis,
    y_axis,
    data,
    reason,
    priority="medium",
    category="dimension"
):

    return {
        "chart_id": chart_id,
        "title": title,
        "description": description,
        "chart_type": chart_type,
        "category": category,
        "x_axis": x_axis,
        "y_axis": y_axis,
        "data": data,
        "reason": reason,
        "priority": priority
    }


# --------------------------------------------------
# KPI CARDS
# --------------------------------------------------

def generate_kpi_cards(kpi_results):

    cards = []

    for index, kpi in enumerate(kpi_results.get("kpis", [])):

        cards.append({
            "id": f"kpi_{index + 1}",
            "name": kpi.get("name"),
            "value": kpi.get("value"),
            "unit": kpi.get("unit"),
            "description": kpi.get("description"),
            "assumption": kpi.get("assumption")
        })

    return cards


# --------------------------------------------------
# DIMENSION CHARTS
# --------------------------------------------------

def choose_dimension_chart_type(category_count, values=None):
    """Select a suitable visual form based on category cardinality."""
    values = values or []

    # Pie and donut charts only make sense for non-negative shares.
    composition_is_valid = (
        category_count >= 2
        and bool(values)
        and all(value >= 0 for value in values)
        and sum(values) > 0
    )

    if composition_is_valid and category_count <= 4:
        return "donut"
    if composition_is_valid and category_count <= 6:
        return "pie"
    if category_count <= 10:
        return "bar"
    return "horizontal_bar"


def generate_dimension_charts(analytics):

    charts = []
    dimension_analysis = analytics.get("dimension_analysis", {})

    for dimension, measures in dimension_analysis.items():
        for measure, rows in measures.items():
            if not rows:
                continue

            aggregation = select_aggregation(measure)
            chart_data = []

            for row in rows:
                value = row.get(aggregation)
                if value is None:
                    continue
                try:
                    value = float(value)
                except (TypeError, ValueError):
                    continue

                chart_data.append({
                    "category": row.get("category", "Unknown"),
                    "value": value
                })

            if not chart_data:
                continue

            chart_data.sort(
                key=lambda item: abs(item["value"]),
                reverse=True
            )
            chart_data = chart_data[:MAX_CATEGORIES]

            chart_type = choose_dimension_chart_type(
                len(chart_data),
                [item["value"] for item in chart_data]
            )
            aggregation_label = get_aggregation_label(aggregation)

            reason = (
                f"Useful for comparing {measure} "
                f"across different {dimension} groups."
            )

            if measure.lower() in {"quantity", "units_sold"}:
                reason += (
                    " Note: Quantity and Units_Sold may overlap. "
                    "Validate their definitions before interpreting "
                    "or combining these measures."
                )

            if chart_type in {"pie", "donut"}:
                reason += (
                    " A composition chart is used because this "
                    "dimension contains only a few categories."
                )

            charts.append(
                make_chart(
                    chart_id=f"dimension_{dimension}_{measure}",
                    title=f"{aggregation_label} {measure} by {dimension}",
                    description=(
                        f"Compare {aggregation_label.lower()} "
                        f"{measure} across {dimension}."
                    ),
                    chart_type=chart_type,
                    x_axis={
                        "column": dimension,
                        "label": dimension
                    },
                    y_axis={
                        "column": measure,
                        "label": f"{aggregation_label} {measure}",
                        "aggregation": aggregation
                    },
                    data=chart_data,
                    reason=reason,
                    priority=(
                        "high"
                        if any(
                            keyword in measure.lower()
                            for keyword in [
                                "revenue", "sales", "quantity",
                                "units", "profit"
                            ]
                        )
                        else "medium"
                    ),
                    category="dimension"
                )
            )

    return charts

# --------------------------------------------------
# COMPOSITION CHARTS (ONE PIE + ONE DONUT WHEN SUITABLE)
# --------------------------------------------------

def generate_composition_charts(df):
    """Build dedicated composition candidates from categorical columns."""

    categorical_columns = [
        column for column in df.columns
        if (
            not pd.api.types.is_numeric_dtype(df[column])
            and 2 <= df[column].nunique(dropna=True) <= 6
        )
    ]

    if not categorical_columns:
        return []

    numeric_columns = [
        column for column in df.columns
        if pd.api.types.is_numeric_dtype(df[column])
        and df[column].nunique(dropna=True) > 1
    ]

    preferred_measure = next(
        (
            column for keyword in ("revenue", "sales", "profit", "amount")
            for column in numeric_columns
            if keyword in column.lower()
        ),
        None
    )

    charts = []
    selected_dimensions = set()

    # Prefer 2-4 groups for a donut, and 5-6 groups for a pie.
    for chart_type, count_range in (("donut", (2, 4)), ("pie", (5, 6))):
        candidates = [
            column for column in categorical_columns
            if count_range[0] <= df[column].nunique(dropna=True) <= count_range[1]
            and column not in selected_dimensions
        ]

        if not candidates:
            continue

        # Favor business dimensions over identifiers/free-text fields.
        dimension = next(
            (column for column in candidates
             if not any(token in column.lower() for token in ("id", "name", "description"))),
            candidates[0]
        )
        selected_dimensions.add(dimension)

        if preferred_measure:
            temporary = df[[dimension, preferred_measure]].copy()
            temporary[preferred_measure] = pd.to_numeric(
                temporary[preferred_measure], errors="coerce"
            )
            grouped = (
                temporary.dropna(subset=[dimension, preferred_measure])
                .groupby(dimension, dropna=False)[preferred_measure]
                .sum()
                .sort_values(ascending=False)
            )
            measure = preferred_measure
            aggregation = "sum"
            measure_label = f"Total {measure}"
        else:
            grouped = df[dimension].dropna().value_counts()
            measure = "record_count"
            aggregation = "count"
            measure_label = "Number of records"

        composition_data = [
            {"category": str(category), "value": float(value)}
            for category, value in grouped.items()
            if pd.notna(value) and float(value) >= 0
        ]

        if len(composition_data) < 2 or sum(row["value"] for row in composition_data) <= 0:
            continue

        charts.append(
            make_chart(
                chart_id=f"composition_{chart_type}_{dimension}_{measure}",
                title=f"{measure_label} by {dimension}",
                description=f"Show how {measure_label.lower()} is distributed across {dimension} groups.",
                chart_type=chart_type,
                x_axis={"column": dimension, "label": dimension},
                y_axis={"column": measure, "label": measure_label, "aggregation": aggregation},
                data=composition_data,
                reason=(
                    f"{chart_type.title()} chart selected to show the share of each of the "
                    f"{len(composition_data)} {dimension} groups."
                ),
                priority="high",
                category="dimension"
            )
        )

    return charts


# --------------------------------------------------
# TIME SERIES CHARTS
# --------------------------------------------------

def generate_time_charts(analytics):

    charts = []

    time_analysis = analytics.get(
        "time_series_analysis", {}
    )

    for date_column, measures in time_analysis.items():

        for measure, rows in measures.items():

            if not rows:
                continue

            aggregation = select_aggregation(measure)

            aggregation_label = get_aggregation_label(
                aggregation
            )

            time_chart_type = (
                "area" if aggregation == "sum" else "line"
            )

            charts.append(
                make_chart(
                    chart_id=f"time_{date_column}_{measure}",
                    title=f"{measure} Trend Over Time",
                    description=(
                        f"Track {aggregation_label.lower()} "
                        f"{measure} over time."
                    ),
                    chart_type=time_chart_type,
                    x_axis={
                        "column": date_column,
                        "label": "Time",
                        "field": "period"
                    },
                    y_axis={
                        "column": measure,
                        "label": measure,
                        "aggregation": aggregation
                    },
                    data=rows,
                    reason=(
                        "Useful for identifying changes, "
                        "fluctuations and trends over time."
                    ),
                    priority="high",
                    category="time_series"
                )
            )

    return charts


# --------------------------------------------------
# NUMERICAL DISTRIBUTION CHARTS
# --------------------------------------------------

def generate_numeric_distribution_charts(df, analytics):

    charts = []

    statistics = analytics.get(
        "numerical_statistics", {}
    )

    for column, stats in statistics.items():

        values = pd.to_numeric(
            df[column],
            errors="coerce"
        ).dropna()

        if len(values) < 2:
            continue

        counts, bin_edges = np.histogram(
            values,
            bins=10
        )

        histogram_data = []

        for index, count in enumerate(counts):

            histogram_data.append({
                "range": (
                    f"{bin_edges[index]:.2f} - "
                    f"{bin_edges[index + 1]:.2f}"
                ),
                "count": int(count)
            })

        charts.append(
            make_chart(
                chart_id=f"distribution_{column}",
                title=f"{column} Distribution",
                description=(
                    f"Explore how values of {column} "
                    f"are distributed."
                ),
                # Existing frontend-compatible chart type.
                # The visualization field identifies its purpose.
                chart_type="bar",
                x_axis={
                    "column": column,
                    "label": "Value range",
                    "field": "range"
                },
                y_axis={
                    "column": "count",
                    "label": "Frequency"
                },
                data=histogram_data,
                reason=(
                    "Useful for understanding value distribution "
                    "and identifying unusual patterns."
                ),
                priority="medium",
                category="distribution"
            )
        )

        # The frontend can use this to distinguish a histogram
        # from an ordinary categorical bar chart.
        charts[-1]["visualization"] = "histogram"

    return charts


# --------------------------------------------------
# SCATTER PLOTS
# --------------------------------------------------

def generate_scatter_charts(df, analytics):

    charts = []

    correlations = analytics.get(
        "correlations", []
    )

    for item in correlations[:MAX_SCATTER_CHARTS]:

        column_x = item["column_1"]
        column_y = item["column_2"]

        if (
            column_x not in df.columns
            or column_y not in df.columns
        ):
            continue

        temporary_df = df[
            [column_x, column_y]
        ].copy()

        temporary_df[column_x] = pd.to_numeric(
            temporary_df[column_x],
            errors="coerce"
        )

        temporary_df[column_y] = pd.to_numeric(
            temporary_df[column_y],
            errors="coerce"
        )

        temporary_df = temporary_df.dropna()

        if len(temporary_df) < 3:
            continue

        if len(temporary_df) > MAX_SCATTER_POINTS:
            temporary_df = temporary_df.sample(
                n=MAX_SCATTER_POINTS,
                random_state=42
            )

        chart_data = [
            {
                "x": float(row[column_x]),
                "y": float(row[column_y])
            }
            for _, row in temporary_df.iterrows()
        ]

        correlation = item["correlation"]

        charts.append(
            make_chart(
                chart_id=f"scatter_{column_x}_{column_y}",
                title=f"{column_x} vs {column_y}",
                description=(
                    f"Explore the relationship between "
                    f"{column_x} and {column_y}."
                ),
                chart_type="scatter",
                x_axis={
                    "column": column_x,
                    "label": column_x
                },
                y_axis={
                    "column": column_y,
                    "label": column_y
                },
                data=chart_data,
                reason=(
                    f"Pearson correlation: {correlation}. "
                    "Correlation does not establish causation."
                ),
                priority="medium",
                category="scatter"
            )
        )

    return charts


# --------------------------------------------------
# BUBBLE CHARTS
# --------------------------------------------------

def generate_bubble_charts(df):
    """Create a bubble chart from three meaningful numeric measures."""

    numeric_columns = []

    for column in df.columns:
        values = pd.to_numeric(df[column], errors="coerce")
        if values.notna().sum() >= 3 and values.nunique(dropna=True) >= 3:
            numeric_columns.append(column)

    if len(numeric_columns) < 3:
        return []

    def find_column(keywords, excluded=None):
        excluded = set(excluded or [])
        for column in numeric_columns:
            name = column.lower()
            if column not in excluded and any(word in name for word in keywords):
                return column
        return None

    # Prefer familiar business measures when available.
    x_column = find_column(["revenue", "sales", "amount", "turnover"])
    y_column = find_column(["profit", "margin", "earnings"], [x_column]) if x_column else None
    z_column = find_column(["quantity", "units", "volume", "count"], [x_column, y_column]) if x_column and y_column else None

    # Fall back to the first three distinct numeric columns.
    chosen = [column for column in [x_column, y_column, z_column] if column]
    for column in numeric_columns:
        if column not in chosen and len(chosen) < 3:
            chosen.append(column)

    if len(chosen) < 3:
        return []

    x_column, y_column, z_column = chosen[:3]
    numeric_data = df[[x_column, y_column, z_column]].apply(
        pd.to_numeric, errors="coerce"
    ).dropna()

    if len(numeric_data) < 3:
        return []

    # Keep bubble sizes positive and bounded for a readable visualization.
    z_values = numeric_data[z_column].abs()
    if z_values.nunique() < 2:
        return []

    chart_data = [
        {
            "x": float(row[x_column]),
            "y": float(row[y_column]),
            "z": float(abs(row[z_column]))
        }
        for _, row in numeric_data.iterrows()
    ]

    if len(chart_data) > MAX_SCATTER_POINTS:
        numeric_data = numeric_data.sample(
            n=MAX_SCATTER_POINTS, random_state=42
        )
        chart_data = [
            {"x": float(row[x_column]), "y": float(row[y_column]), "z": float(abs(row[z_column]))}
            for _, row in numeric_data.iterrows()
        ]

    return [
        make_chart(
            chart_id=f"bubble_{x_column}_{y_column}_{z_column}",
            title=f"{x_column} vs {y_column} by {z_column}",
            description=(
                f"Compare {y_column} against {x_column}; bubble size represents {z_column}."
            ),
            chart_type="bubble",
            x_axis={"column": x_column, "label": x_column},
            y_axis={"column": y_column, "label": y_column},
            data=chart_data,
            reason=(
                f"A third measure, {z_column}, is encoded by bubble size to reveal an additional dimension."
            ),
            priority="high",
            category="bubble"
        )
    ]


# --------------------------------------------------
# CORRELATION HEATMAP
# --------------------------------------------------

def generate_correlation_charts(analytics):

    correlations = analytics.get(
        "correlations", []
    )

    if not correlations:
        return []

    data = [
        {
            "column_1": item["column_1"],
            "column_2": item["column_2"],
            "correlation": item["correlation"]
        }
        for item in correlations
    ]

    return [
        make_chart(
            chart_id="correlation_heatmap",
            title="Numerical Correlation Analysis",
            description=(
                "Explore statistical relationships "
                "between numerical variables."
            ),
            chart_type="heatmap",
            x_axis={
                "column": "column_1",
                "label": "Variable"
            },
            y_axis={
                "column": "column_2",
                "label": "Variable"
            },
            data=data,
            reason=(
                "Useful for identifying positive and negative "
                "statistical relationships. Correlation does "
                "not establish causation."
            ),
            priority="medium",
            category="correlation"
        )
    ]


# --------------------------------------------------
# FILTER GENERATION
# --------------------------------------------------

def generate_filters(df, column_understanding):

    filters = []

    for column, details in column_understanding.items():

        if column not in df.columns:
            continue

        role = details.get("data_role", "unknown")

        if role in {"dimension", "categorical"}:

            series = df[column]

            unique_values = (
                series.dropna()
                .astype(str)
                .unique()
                .tolist()
            )

            if len(unique_values) > 100:
                continue

            options = sorted(unique_values)

            if series.isna().any():
                options.append("(Missing)")

            filters.append({
                "column": column,
                "filter_type": "multi_select",
                "label": details.get(
                    "business_meaning", column
                ),
                "options": options,
                "missing_count": int(series.isna().sum()),
                "recommended": True
            })

        elif role == "date":

            dates = pd.to_datetime(
                df[column],
                errors="coerce"
            )

            valid_dates = dates.dropna()

            if valid_dates.empty:
                continue

            filters.append({
                "column": column,
                "filter_type": "date_range",
                "label": details.get(
                    "business_meaning", column
                ),
                "min": valid_dates.min().isoformat(),
                "max": valid_dates.max().isoformat(),
                "recommended": True
            })

        elif role == "measure":

            values = pd.to_numeric(
                df[column],
                errors="coerce"
            ).dropna()

            if values.empty:
                continue

            filters.append({
                "column": column,
                "filter_type": "numeric_range",
                "label": details.get(
                    "business_meaning", column
                ),
                "min": float(values.min()),
                "max": float(values.max()),
                "recommended": False
            })

    return filters[:MAX_FILTERS]


# --------------------------------------------------
# AI CHART RECOMMENDATIONS
# --------------------------------------------------

def generate_ai_chart_recommendations(column_understanding):

    recommendations = []

    for column, details in column_understanding.items():

        suggested_charts = details.get(
            "recommended_charts", []
        )

        if isinstance(suggested_charts, str):
            suggested_charts = [suggested_charts]

        for suggested_chart in suggested_charts:

            chart_type = normalize_chart_type(
                suggested_chart
            )

            if chart_type is None:
                continue

            recommendations.append({
                "column": column,
                "business_meaning": details.get(
                    "business_meaning"
                ),
                "data_role": details.get(
                    "data_role"
                ),
                "suggested_chart": suggested_chart,
                "chart_type": chart_type,
                "renderable": (
                    chart_type in SUPPORTED_CHARTS
                ),
                "analytical_importance": details.get(
                    "analytical_importance"
                )
            })

    return recommendations


# --------------------------------------------------
# CHART PRIORITY
# --------------------------------------------------

def prioritize_charts(charts):

    priority_order = {
        "high": 0,
        "medium": 1,
        "low": 2
    }

    return sorted(
        charts,
        key=lambda chart: priority_order.get(
            chart.get("priority"),
            2
        )
    )


# --------------------------------------------------
# BALANCED CHART SELECTION
# --------------------------------------------------

def select_balanced_charts(charts):

    selected = []
    remaining = list(charts)

    # Reserve one slot for each useful composition/third-variable chart
    # when the dataset contains suitable data for that visualization.
    for chart_type in ("pie", "donut", "bubble"):
        candidates = prioritize_charts([
            chart for chart in remaining
            if chart.get("chart_type") == chart_type
        ])
        if candidates and len(selected) < MAX_CHARTS:
            selected.append(candidates[0])
            selected_id = candidates[0]["chart_id"]
            remaining = [
                chart for chart in remaining
                if chart["chart_id"] != selected_id
            ]

    # Then reserve space for each analytical category.
    for category, limit in CHART_LIMITS.items():
        category_charts = prioritize_charts([
            chart for chart in remaining
            if chart.get("category") == category
        ])
        slots = min(limit, MAX_CHARTS - len(selected))
        selected.extend(category_charts[:slots])

        selected_ids = {chart["chart_id"] for chart in selected}
        remaining = [
            chart for chart in remaining
            if chart["chart_id"] not in selected_ids
        ]

    # Fill any remaining slots with the highest-priority candidates.
    if len(selected) < MAX_CHARTS:
        remaining = prioritize_charts(remaining)
        selected.extend(remaining[:MAX_CHARTS - len(selected)])

    return selected[:MAX_CHARTS]


# --------------------------------------------------
# COMPLETE DYNAMIC CHART ENGINE
# --------------------------------------------------

def generate_chart_recommendations(dataset_id: str):

    # 1. Load original dataset

    df = load_dataset(dataset_id)

    if df.empty:
        raise ValueError("Dataset is empty.")

    # 2. Run analytical engine

    analytics = analyze_dataset(dataset_id)

    # 3. Understand dataset using LLM

    understanding_response = understand_dataset(
        dataset_id
    )

    understanding = understanding_response[
        "understanding"
    ]

    column_understanding = get_column_understanding(
        understanding
    )

    # 4. Generate chart candidates

    charts = []

    charts.extend(
        generate_time_charts(analytics)
    )

    charts.extend(
        generate_dimension_charts(analytics)
    )

    charts.extend(
        generate_composition_charts(df)
    )

    charts.extend(
        generate_scatter_charts(df, analytics)
    )

    charts.extend(
        generate_bubble_charts(df)
    )

    charts.extend(
        generate_numeric_distribution_charts(
            df, analytics
        )
    )

    charts.extend(
        generate_correlation_charts(analytics)
    )

    # 5. Keep supported chart types only

    charts = [
        chart for chart in charts
        if chart["chart_type"] in SUPPORTED_CHARTS
    ]

    # 6. Remove duplicate chart IDs

    unique_charts = {}

    for chart in charts:
        unique_charts[chart["chart_id"]] = chart

    charts = list(unique_charts.values())

    # 7. Select charts with category diversity

    charts = select_balanced_charts(charts)

    # 8. Generate filters

    filters = generate_filters(
        df,
        column_understanding
    )

    # 9. Generate KPI cards

    kpi_results = calculate_kpis(dataset_id)

    kpi_cards = generate_kpi_cards(
        kpi_results
    )

    # 10. Generate AI chart recommendations

    ai_recommendations = (
        generate_ai_chart_recommendations(
            column_understanding
        )
    )

    # 11. Count selected chart categories

    chart_categories = {}

    for chart in charts:

        category = chart.get("category", "other")

        chart_categories[category] = (
            chart_categories.get(category, 0) + 1
        )

    # 12. Final response

    return {
        "success": True,
        "dataset_id": dataset_id,

        "dataset_summary": {
            "name": understanding.get(
                "dataset_purpose"
            ),
            "domain": understanding.get(
                "business_domain"
            ),
            "description": understanding.get(
                "dataset_summary"
            )
        },

        "kpi_cards": kpi_cards,

        "charts": charts,

        "filters": filters,

        "ai_chart_recommendations": ai_recommendations,

        "chart_count": len(charts),

        "chart_category_counts": chart_categories,

        "filter_count": len(filters),

        "ai_recommendation_count": len(ai_recommendations),

        "message": (
            "Dynamic chart recommendations generated successfully."
        )
    }
