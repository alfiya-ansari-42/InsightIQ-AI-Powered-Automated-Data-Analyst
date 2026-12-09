
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.upload import router as upload_router
from app.api.profiling import router as profiling_router
from app.api.understanding import router as understanding_router
from app.api.analytics import router as analytics_router
from app.api.kpis import router as kpis_router
from app.api.insights import router as insights_router
from app.api.charts import router as charts_router
from app.api.dashboard import router as dashboard_router

app = FastAPI(
    title="InsightIQ API",
    description="AI-Powered Automated Data Analyst",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(profiling_router)
app.include_router(understanding_router)
app.include_router(analytics_router)
app.include_router(kpis_router)
app.include_router(insights_router)
app.include_router(charts_router)
app.include_router(dashboard_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to InsightIQ API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
