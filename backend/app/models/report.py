from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    emergency_call_id = Column(Integer, ForeignKey("emergency_calls.id"), nullable=False)
    ai_diagnosis = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    emergency_call = relationship("EmergencyCall", backref="reports")
