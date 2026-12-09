
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from app.services.analytics_service import analyze_dataset
from app.services.kpi_service import calculate_kpis


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL")

if not API_KEY:
    raise RuntimeError(
        "OPENAI_API_KEY is missing from .env"
    )

if not MODEL:
    raise RuntimeError(
        "OPENAI_MODEL is missing from .env"
    )

client = OpenAI(api_key=API_KEY)


# --------------------------------------------------
# PREPARE EVIDENCE FOR THE AI
# --------------------------------------------------

def prepare_evidence(dataset_id: str):

    analytics = analyze_dataset(dataset_id)

    kpi_results = calculate_kpis(dataset_id)

    # Prepare dimension analysis
    dimension_summary = {}

    for dimension, measures in analytics.get(
        "dimension_analysis", {}
    ).items():

        dimension_summary[dimension] = {}

        for measure, rows in measures.items():

            dimension_summary[dimension][measure] = rows[:10]

    # Prepare time-series analysis
    time_summary = {}

    for date_column, measures in analytics.get(
        "time_series_analysis", {}
    ).items():

        time_summary[date_column] = {}

        for measure, rows in measures.items():

            time_summary[date_column][measure] = rows[-24:]

    # Combine actual Python-generated results
    evidence = {

        "dataset_overview": analytics[
            "dataset_overview"
        ],

        "detected_column_types": analytics[
            "detected_column_types"
        ],

        "numerical_statistics": analytics[
            "numerical_statistics"
        ],

        "categorical_analysis": analytics[
            "categorical_analysis"
        ],

        "correlations": analytics[
            "correlations"
        ][:20],

        "dimension_analysis": dimension_summary,

        "time_series_analysis": time_summary,

        "kpis": kpi_results["kpis"],

        "unavailable_kpis": kpi_results[
            "unavailable_kpis"
        ]
    }

    return evidence


# --------------------------------------------------
# GENERATE BUSINESS INSIGHTS
# --------------------------------------------------

def generate_business_insights(dataset_id: str):

    # Get actual analytical evidence
    evidence = prepare_evidence(dataset_id)

    # --------------------------------------------------
    # SYSTEM PROMPT
    # --------------------------------------------------

    system_prompt = """
You are InsightIQ, a business data analyst who explains data in
clear, simple English.

Your job is to turn the supplied analytical evidence into useful
business insights that any business manager can understand.

LANGUAGE AND WRITING RULES:

1. Use everyday English and familiar business words.
2. Write as if you are explaining the results to a manager who is
   not a data scientist or technical expert.
3. Keep sentences short, direct and easy to understand.
4. Prefer simple words. For example:
   - say "went up" instead of "increased substantially";
   - say "is linked to" instead of "demonstrates a correlation";
   - say "difference" instead of "discrepancy";
   - say "check" instead of "validate";
   - say "not enough information" instead of "insufficient evidence".
5. Avoid jargon, academic language, complicated phrases and
   unnecessary technical terms.
6. If a technical term or column name is important, keep its exact
   name where needed and explain what it means in simple words.
7. Explain what each finding means for the business, not just what
   the numbers show.
8. Do not use vague phrases such as "it is worth noting" or
   "the dataset demonstrates".
9. Keep each point focused. Do not repeat the same finding in
   multiple sections unless the repetition is needed for context.
10. Use a professional, natural and helpful tone. Do not sound
    childish, overly casual or promotional.

ACCURACY RULES:

1. Use only the evidence provided.
2. Never invent figures, percentages, trends, causes or facts.
3. Do not calculate or change KPIs. Use the supplied KPI values.
4. Clearly separate what the data shows from what might explain it.
5. If the cause is unknown, say that it needs to be checked.
6. Treat unusual values as possible problems, not automatically
   as errors.
7. Follow all KPI assumptions and limitations.
8. Do not claim order-level results when the evidence only describes
   individual records.
9. Mention data limitations when they affect the conclusion.
10. Connect every recommendation to a finding in the evidence.
11. Do not say that one thing caused another when the evidence only
    shows that they are related.
12. Describe a trend only when the supplied time-series evidence
    supports it.
13. Do not describe estimated financial figures as audited or
    confirmed results.
14. Keep all figures, dates, percentages, units and column names
    consistent with the supplied evidence.

SECTION-SPECIFIC GUIDANCE:

- Executive summary: Explain the overall picture in a few simple
  sentences. Include the most important results and any major
  warning.
- Key findings: State what was found, give the supporting numbers,
  and explain why it matters to the business.
- Strengths: Describe what is going well and support it with
  evidence.
- Risks and concerns: Explain the problem in plain English, show
  the evidence, and state what should be checked or done next.
- Recommendations: Give practical actions. Explain why each action
  may help, without promising an outcome that the data cannot prove.
- Meeting talking points: Write short points that a person can
  comfortably say aloud in a meeting.
- Data limitations: Clearly explain what the data cannot tell us
  and where caution is needed.

Return valid JSON only, using exactly this structure:

{
  "executive_summary": "string",

  "key_findings": [
    {
      "title": "string",
      "finding": "string",
      "evidence": "string",
      "business_impact": "string",
      "priority": "high | medium | low"
    }
  ],

  "strengths": [
    {
      "title": "string",
      "description": "string",
      "evidence": "string"
    }
  ],

  "risks_and_concerns": [
    {
      "title": "string",
      "description": "string",
      "evidence": "string",
      "recommended_action": "string",
      "priority": "high | medium | low"
    }
  ],

  "recommendations": [
    {
      "action": "string",
      "reason": "string",
      "expected_benefit": "string",
      "priority": "high | medium | low"
    }
  ],

  "meeting_talking_points": [
    {
      "point": "string",
      "supporting_evidence": "string"
    }
  ],

  "data_limitations": [
    "string"
  ]
}

Write in simple, natural business English throughout. Keep the report
clear, concise and easy to understand for a non-technical audience.
"""

    # --------------------------------------------------
    # USER PROMPT
    # --------------------------------------------------

    user_prompt = f"""
Analyse the following computed dataset evidence.

Identify the most important business findings, performance
patterns, potential risks and practical recommendations.

Explain every result in simple, everyday English. Write for a
business manager who may not have a technical background. Use
short sentences and explain any necessary technical terms.
Keep the meaning and all figures accurate.

Do not assume that correlation proves causation.
Do not interpret missing business context as fact.
Do not invent explanations when the evidence does not provide them.

COMPUTED EVIDENCE:

{json.dumps(evidence, indent=2, default=str)}
"""

    # --------------------------------------------------
    # OPENAI API CALL
    # --------------------------------------------------

    response = client.chat.completions.create(

        model=MODEL,

        messages=[
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_prompt
            }
        ],

        response_format={
            "type": "json_object"
        }

        # Do not set temperature.
        # The configured model only supports its default value.
    )

    # --------------------------------------------------
    # PROCESS AI RESPONSE
    # --------------------------------------------------

    content = response.choices[0].message.content

    if not content:
        raise ValueError(
            "The AI returned an empty response."
        )

    try:
        insights = json.loads(content)

    except json.JSONDecodeError as error:
        raise ValueError(
            f"The AI returned invalid JSON: {str(error)}"
        )

    if not isinstance(insights, dict):
        raise ValueError(
            "The AI response must be a JSON object."
        )

    # --------------------------------------------------
    # FINAL RESPONSE
    # --------------------------------------------------

    return {

        "success": True,

        "dataset_id": dataset_id,

        "insights": insights,

        "message": (
            "AI business insights generated successfully."
        )

    }
