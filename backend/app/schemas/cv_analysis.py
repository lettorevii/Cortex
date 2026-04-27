from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class CVAnalysisBase(BaseModel):
    original_filename: str
    raw_text: Optional[str] = None


class CVAnalysisCreate(CVAnalysisBase):
    file_path: str


class CVAnalysisResponse(BaseModel):
    id: int
    user_id: int
    original_filename: str
    file_path: str
    raw_text: Optional[str] = None
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    location: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    education_summary: Optional[str] = None
    work_experience: Optional[str] = None
    skills: Optional[str] = None
    overall_summary: Optional[str] = None
    strength_areas: Optional[str] = None
    improvement_areas: Optional[str] = None
    recommended_roles: Optional[str] = None
    analysis_status: str
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CVAnalysisDetail(CVAnalysisResponse):
    # Additional detailed analysis fields can be added here
    pass


class CVAnalysisList(BaseModel):
    analyses: list[CVAnalysisResponse]
    total: int
    page: int
    page_size: int