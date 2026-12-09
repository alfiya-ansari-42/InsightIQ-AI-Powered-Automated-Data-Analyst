
import os
import json

from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI

from app.services.profiling_service import profile_dataset
from app.schemas.understanding_schema import DatasetUnderstanding


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL")

if not API_KEY:
    raise RuntimeError("OPENAI_API_KEY is missing from .env")

if not MODEL:
    raise RuntimeError("OPENAI_MODEL is missing from .env")

client = OpenAI(api_key=API_KEY)


# --------------------------------------------------
# AI DATASET UNDERSTANDING
# --------------------------------------------------

def understand_dataset(dataset_id: str):

    # Step 1: Retrieve actual profiling results

    profiling = profile_dataset(dataset_id)

    # Step 2: Prepare dataset information for the LLM

    dataset_information = {
        "overview": profiling["overview"],
        "columns": profiling["column_profiles"]
    }

    # Step 3: Define AI instructions

    system_prompt = """
    You are an expert Business Intelligence Analyst
    and Data Analytics Consultant.

    Your responsibility is to understand uploaded
    business datasets and recommend meaningful analysis.

    Analyze every column carefully.

    For each column identify:

    1. Its business meaning.
    2. Its analytical role.
    3. Its importance in business analysis.
    4. Suitable chart types.
    5. Useful filters.

    Classify each column using these roles:

    - dimension: Business grouping or segmentation.
    - measure: Numerical business metric.
    - date: Date or time information.
    - identifier: Unique record identifier.
    - categorical: Category or status information.
    - unknown: Meaning cannot be determined.

    Also recommend:

    - Relevant business KPIs.
    - Important business questions.
    - Useful analytical investigations.

    IMPORTANT RULES:

    - Analyze ALL provided columns.
    - Only reference columns that actually exist.
    - Do not invent dataset information.
    - Do not calculate or invent actual KPI values.
    - Provide calculation logic for recommended KPIs.
    - Do not claim trends based only on sample values.
    - Clearly distinguish assumptions from known facts.
    - Recommend charts that suit the actual data.
    """

    # Step 4: Send request to OpenAI

    completion = client.chat.completions.parse(

        model=MODEL,

        messages=[

            {
                "role": "system",
                "content": system_prompt
            },

            {
                "role": "user",
                "content": json.dumps(
                    dataset_information,
                    ensure_ascii=False
                )
            }

        ],

        response_format=DatasetUnderstanding

    )

    # Step 5: Extract structured response

    message = completion.choices[0].message

    if message.refusal:
        raise RuntimeError(
            f"AI refused the request: {message.refusal}"
        )

    if message.parsed is None:
        raise RuntimeError(
            "AI returned an incomplete understanding response."
        )

    result = message.parsed

    # Step 6: Validate referenced columns

    available_columns = set(
        profiling["column_profiles"].keys()
    )

    for column in result.columns:

        if column.column_name not in available_columns:
            raise RuntimeError(
                f"AI returned an unknown column: "
                f"{column.column_name}"
            )

    for kpi in result.recommended_kpis:

        unknown_columns = (
            set(kpi.required_columns) - available_columns
        )

        if unknown_columns:
            raise RuntimeError(
                f"KPI references unknown columns: "
                f"{unknown_columns}"
            )

    # Step 7: Return results

    return {
        "success": True,
        "dataset_id": dataset_id,
        "understanding": result.model_dump(),
        "message": "Dataset understood successfully."
    }
