from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class JobCreate(BaseModel):
    title: str
    department: Optional[str] = None
    location: str
    employment_type: str = "full-time"
    experience_required: Optional[str] = None
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    description: Optional[str] = None

class JobResponse(BaseModel):
    id: int
    title: str
    department: Optional[str]
    location: str
    employment_type: str
    experience_required: Optional[str]
    required_skills: List[str]
    preferred_skills: List[str]
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class MatchDetails(BaseModel):
    location_match: bool
    skills_match_percentage: int
    experience_match: bool
    matched_skills: List[str]
    missing_skills: List[str]

class JobMatchResponse(BaseModel):
    cv_id: int
    full_name: str
    email: Optional[str]
    phone_number: Optional[str]
    location: Optional[str]
    skills: List[str]
    experience_years: int
    match_score: int
    match_details: MatchDetails
