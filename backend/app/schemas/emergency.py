from pydantic import BaseModel
from typing import Dict, Any, Optional
from datetime import datetime


class EmergencyCallCreate(BaseModel):
    motor_id: str
    motor_name: str
    anomaly_data: Dict[str, Any]


class EmergencyCallResponse(BaseModel):
    id: int
    motor_id: str
    motor_name: str
    anomaly_data: Dict[str, Any]
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ReportCreate(BaseModel):
    emergency_call_id: int
    ai_diagnosis: str


class ReportResponse(BaseModel):
    id: int
    emergency_call_id: int
    ai_diagnosis: str
    created_at: datetime

    class Config:
        from_attributes = True


class ReportWithCallData(ReportResponse):
    motor_id: str
    motor_name: str
    anomaly_data: Dict[str, Any]
    call_created_at: datetime
