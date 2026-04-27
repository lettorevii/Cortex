from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.report import Report
from app.models.emergency_call import EmergencyCall
from app.schemas.emergency import ReportCreate, ReportResponse, ReportWithCallData

router = APIRouter()


@router.post("/")
async def create_report(
    report_data: ReportCreate,
    db: Session = Depends(get_db)
):
    """Create a new report for an emergency call"""
    try:
        # Check if emergency call exists
        call = db.query(EmergencyCall).filter(EmergencyCall.id == report_data.emergency_call_id).first()
        if not call:
            raise HTTPException(status_code=404, detail="Emergency call not found")

        report = Report(
            emergency_call_id=report_data.emergency_call_id,
            ai_diagnosis=report_data.ai_diagnosis
        )
        db.add(report)
        db.commit()
        db.refresh(report)

        return {"success": True, "data": {
            "id": report.id,
            "emergency_call_id": report.emergency_call_id,
            "ai_diagnosis": report.ai_diagnosis,
            "created_at": report.created_at
        }}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create report: {str(e)}")


@router.get("/")
async def get_reports(
    call_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get all reports with emergency call data"""
    try:
        query = db.query(
            Report.id,
            Report.emergency_call_id,
            Report.ai_diagnosis,
            Report.created_at,
            EmergencyCall.motor_id,
            EmergencyCall.motor_name,
            EmergencyCall.anomaly_data,
            EmergencyCall.created_at.label('call_created_at')
        ).join(EmergencyCall, Report.emergency_call_id == EmergencyCall.id)

        if call_id:
            query = query.filter(EmergencyCall.id == call_id)

        results = query.order_by(Report.created_at.desc()).all()

        # Convert to dict format
        reports = []
        for r in results:
            reports.append({
                "id": r.id,
                "emergency_call_id": r.emergency_call_id,
                "ai_diagnosis": r.ai_diagnosis,
                "created_at": r.created_at,
                "motor_id": r.motor_id,
                "motor_name": r.motor_name,
                "anomaly_data": r.anomaly_data,
                "call_created_at": r.call_created_at
            })

        return {"success": True, "data": reports}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch reports: {str(e)}")


@router.get("/{report_id}")
async def get_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific report with emergency call data"""
    result = db.query(
        Report.id,
        Report.emergency_call_id,
        Report.ai_diagnosis,
        Report.created_at,
        EmergencyCall.motor_id,
        EmergencyCall.motor_name,
        EmergencyCall.anomaly_data,
        EmergencyCall.created_at.label('call_created_at')
    ).join(EmergencyCall, Report.emergency_call_id == EmergencyCall.id)\
     .filter(Report.id == report_id).first()

    if not result:
        raise HTTPException(status_code=404, detail="Report not found")

    report_data = {
        "id": result.id,
        "emergency_call_id": result.emergency_call_id,
        "ai_diagnosis": result.ai_diagnosis,
        "created_at": result.created_at,
        "motor_id": result.motor_id,
        "motor_name": result.motor_name,
        "anomaly_data": result.anomaly_data,
        "call_created_at": result.call_created_at
    }

    return {"success": True, "data": [report_data]}
