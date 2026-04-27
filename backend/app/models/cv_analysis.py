from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class CVAnalysis(Base):
    __tablename__ = "cv_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Original CV data
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    raw_text = Column(Text, nullable=True)
    content_hash = Column(String, nullable=False, index=True)  # For deduplication

    # Extracted information
    full_name = Column(String, nullable=True)
    phone_number = Column(String, nullable=True)
    email = Column(String, nullable=True)
    location = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    github_url = Column(String, nullable=True)

    # AI Analysis results
    education_summary = Column(Text, nullable=True)
    work_experience = Column(Text, nullable=True)
    skills = Column(Text, nullable=True)
    overall_summary = Column(Text, nullable=True)
    strength_areas = Column(Text, nullable=True)
    improvement_areas = Column(Text, nullable=True)
    recommended_roles = Column(Text, nullable=True)

    # Metadata
    analysis_status = Column(String, default="pending")  # pending, processing, completed, failed, cached
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    user = relationship("User", back_populates="cv_analyses")
    ai_interviews = relationship("AIInterview", back_populates="cv_analysis", cascade="all, delete-orphan")