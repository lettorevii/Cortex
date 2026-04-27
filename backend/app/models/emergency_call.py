from sqlalchemy import Column, Integer, String, JSON, DateTime, Enum
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class CallStatus(str, enum.Enum):
    ACTIVE = "active"
    RESOLVED = "resolved"
    IN_PROGRESS = "in_progress"


class EmergencyCall(Base):
    __tablename__ = "emergency_calls"

    id = Column(Integer, primary_key=True, index=True)
    motor_id = Column(String, nullable=False)
    motor_name = Column(String, nullable=False)
    anomaly_data = Column(JSON, nullable=False)
    status = Column(Enum(CallStatus), default=CallStatus.ACTIVE)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
