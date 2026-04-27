from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base


class CompetitorAnalysis(Base):
    __tablename__ = "competitor_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Business Information
    business_category = Column(String, nullable=False)
    instagram_followers = Column(String, nullable=False)
    ad_budget = Column(String, nullable=False)
    target_audience = Column(String, nullable=True)
    business_goals = Column(Text, nullable=True)
    content_type = Column(String, nullable=True)
    posting_frequency = Column(String, nullable=True)

    # Competitor Information
    competitor_input_method = Column(String, nullable=False)  # "manual" or "auto"
    competitors = Column(JSON, nullable=True)  # List of competitor names/handles

    # Analysis Results
    analysis_status = Column(String, default="pending")  # pending, processing, completed, failed
    analysis_results = Column(JSON, nullable=True)
    error_message = Column(Text, nullable=True)

    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    user = relationship("User", back_populates="competitor_analyses")
