from pydantic import BaseModel
from typing import Dict, Any, Optional
from datetime import datetime


class LifetimePredictionCreate(BaseModel):
    motor_id: str
    motor_name: str
    motor_data: Dict[str, Any]


class LifetimePredictionResponse(BaseModel):
    id: int
    motor_id: str
    motor_name: str
    motor_data: Dict[str, Any]
    ai_prediction: str
    predicted_lifetime_hours: Optional[float] = None
    confidence_score: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True
