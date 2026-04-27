from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api.endpoints import auth, users, anomaly, emergency, reports, ai_diagnosis, lifetime_prediction, cv_analysis, job_matching, ai_interview
from app.api import competitor_analysis

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(anomaly.router, prefix="/api/anomaly", tags=["Anomaly Detection"])
app.include_router(emergency.router, prefix="/api/emergency", tags=["Emergency Calls"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])
app.include_router(ai_diagnosis.router, prefix="/api/ai-diagnosis", tags=["AI Diagnosis"])
app.include_router(lifetime_prediction.router, prefix="/api/lifetime-prediction", tags=["Lifetime Prediction"])
app.include_router(cv_analysis.router, prefix="/api/cv-analysis", tags=["CV Analysis"])
app.include_router(job_matching.router, prefix="/api/job-matching", tags=["Job Matching"])
app.include_router(ai_interview.router, prefix="/api/ai-interview", tags=["AI Interview"])
app.include_router(competitor_analysis.router, prefix="/api/social-ad", tags=["Social Ad"])


@app.get("/")
async def root():
    return {"message": "Cortex Backend API", "status": "running"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
