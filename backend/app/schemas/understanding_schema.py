
from pydantic import BaseModel
from typing import Literal


class ColumnUnderstanding(BaseModel):
    column_name: str

    business_meaning: str

    data_role: Literal[
        "dimension",
        "measure",
        "date",
        "identifier",
        "categorical",
        "unknown"
    ]

    analytical_importance: str

    recommended_charts: list[str]

    recommended_filters: list[str]


class KPIRecommendation(BaseModel):
    name: str
    description: str
    required_columns: list[str]
    calculation_logic: str


class DatasetUnderstanding(BaseModel):
    dataset_purpose: str

    business_domain: str

    dataset_summary: str

    columns: list[ColumnUnderstanding]

    recommended_kpis: list[KPIRecommendation]

    recommended_business_questions: list[str]

    recommended_analyses: list[str]
