from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.emergency_call import EmergencyCall
from app.schemas.emergency import EmergencyCallCreate, EmergencyCallResponse

router = APIRouter()


@router.post("/", response_model=EmergencyCallResponse)
async def create_emergency_call(
    call_data: EmergencyCallCreate,
    db: Session = Depends(get_db)
):
    """Create a new emergency call when anomaly is detected"""
    try:
        emergency_call = EmergencyCall(
            motor_id=call_data.motor_id,
            motor_name=call_data.motor_name,
            anomaly_data=call_data.anomaly_data
        )
        db.add(emergency_call)
        db.commit()
        db.refresh(emergency_call)
        return emergency_call
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create emergency call: {str(e)}")


@router.get("/", response_model=List[EmergencyCallResponse])
async def get_emergency_calls(
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get all emergency calls, optionally filtered by status"""
    try:
        query = db.query(EmergencyCall)
        if status:
            query = query.filter(EmergencyCall.status == status)
        calls = query.order_by(EmergencyCall.created_at.desc()).all()
        return calls
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch emergency calls: {str(e)}")


@router.get("/{call_id}", response_model=EmergencyCallResponse)
async def get_emergency_call(
    call_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific emergency call by ID"""
    call = db.query(EmergencyCall).filter(EmergencyCall.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Emergency call not found")
    return call


@router.patch("/{call_id}/status")
async def update_call_status(
    call_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    """Update emergency call status"""
    call = db.query(EmergencyCall).filter(EmergencyCall.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Emergency call not found")

    call.status = status
    db.commit()
    db.refresh(call)
    return {"success": True, "data": call}
