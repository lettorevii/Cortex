from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class AIInterview(Base):
    __tablename__ = "ai_interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    cv_analysis_id = Column(Integer, ForeignKey("cv_analyses.id"), nullable=False)

    # Interview metadata
    status = Column(String, default="active")  # "active", "completed", "paused"
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)

    # Interview data
    conversation_history = Column(JSON, default=list)  # [{role, content, timestamp, audio_url}]
    interview_summary = Column(Text, nullable=True)
    evaluation_notes = Column(Text, nullable=True)

    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="ai_interviews")
    cv_analysis = relationship("CVAnalysis", back_populates="ai_interviews")
