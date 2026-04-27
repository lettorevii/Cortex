from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class InterviewMessage(BaseModel):
    role: str  # "ai" | "user"
    content: str
    timestamp: datetime
    audio_url: Optional[str] = None


class InterviewStart(BaseModel):
    cv_analysis_id: int


class InterviewMessageRequest(BaseModel):
    message: str


class InterviewResponse(BaseModel):
    id: int
    user_id: int
    cv_analysis_id: int
    status: str
    conversation_history: List[InterviewMessage]
    started_at: datetime
    ended_at: Optional[datetime] = None
    interview_summary: Optional[str] = None
    evaluation_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class InterviewListItem(BaseModel):
    id: int
    cv_analysis_id: int
    candidate_name: Optional[str] = None
    status: str
    started_at: datetime
    ended_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CVForInterview(BaseModel):
    id: int
    original_filename: str
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone_number: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[str] = None
    overall_summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AIMessageResponse(BaseModel):
    message: str
    audio_url: Optional[str] = None
    timestamp: datetime
