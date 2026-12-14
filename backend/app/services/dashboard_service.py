
from app.services.profiling_service import profile_dataset
from app.services.understanding_service import understand_dataset
from app.services.analytics_service import analyze_dataset
from app.services.kpi_service import calculate_kpis
from app.services.insights_service import generate_business_insights
from app.services.chart_service import generate_chart_recommendations


def generate_dashboard(dataset_id: str):

    # 1. Dataset profiling
    profiling = profile_dataset(dataset_id)

    # 2. AI dataset understanding
    understanding = understand_dataset(dataset_id)

    # 3. Automated analytics
    analytics = analyze_dataset(dataset_id)

    # 4. KPI calculations
    kpis = calculate_kpis(dataset_id)

    # 5. AI business insights
    insights = generate_business_insights(dataset_id)

    # 6. Dynamic chart recommendations
    charts = generate_chart_recommendations(dataset_id)

    return {
        "success": True,
        "dataset_id": dataset_id,

        "dataset_profile": profiling,

        "dataset_understanding": understanding,

        "analytics": analytics,

        "kpis": kpis,

        "business_insights": insights,

        "visualizations": charts,

        "message": "Dashboard data generated successfully."
    }
