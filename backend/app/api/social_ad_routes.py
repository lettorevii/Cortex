from fastapi import APIRouter
from app.api import competitor_analysis

api_router = APIRouter()

api_router.include_router(
    competitor_analysis.router,
    prefix="/social-ad",
    tags=["social-ad"]
)
