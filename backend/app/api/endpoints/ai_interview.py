import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import Response
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from app.core.database import get_db
from app.models.cv_analysis import CVAnalysis
from app.models.ai_interview import AIInterview
from app.schemas.ai_interview import (
    InterviewStart,
    InterviewResponse,
    InterviewListItem,
    CVForInterview,
    InterviewMessageRequest,
    AIMessageResponse,
    InterviewMessage
)
from app.services.ai_interview_service import ai_interview_service
router = APIRouter()

# Audio storage directory
AUDIO_DIR = "uploads/interview_audio"
os.makedirs(AUDIO_DIR, exist_ok=True)
@router.get("/cvs", response_model=List[CVForInterview])
async def get_cvs_for_interview(

    db: Session = Depends(get_db)
):
    """Get all completed CV analyses for interview selection"""
    try:
        cvs = db.query(CVAnalysis).filter(
            
            CVAnalysis.analysis_status == "completed"
        ).order_by(CVAnalysis.created_at.desc()).all()

        return cvs

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
@router.post("/start", response_model=InterviewResponse)
async def start_interview(
    interview_data: InterviewStart,

    db: Session = Depends(get_db)
):
    """Start a new AI interview"""
    try:
        # Get CV analysis
        cv_analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == interview_data.cv_analysis_id,
            
        ).first()

        if not cv_analysis:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CV analysis not found"
            )

        # Check if there's already an active interview
        existing_interview = db.query(AIInterview).filter(
            AIInterview.cv_analysis_id == interview_data.cv_analysis_id,
            AIInterview.status == "active"
        ).first()

        if existing_interview:
            return InterviewResponse.model_validate(existing_interview)

        # Generate opening message
        cv_data = {
            "full_name": cv_analysis.full_name,
            "location": cv_analysis.location,
            "work_experience": cv_analysis.work_experience,
            "skills": cv_analysis.skills,
            "overall_summary": cv_analysis.overall_summary
        }

        opening_message = ai_interview_service.start_interview(cv_data)

        # Generate audio for opening message
        audio_url = None
        try:
            audio_data = ai_interview_service.text_to_speech(opening_message)
            if audio_data:
                audio_filename = f"{uuid.uuid4()}.mp3"
                audio_path = os.path.join(AUDIO_DIR, audio_filename)
                with open(audio_path, "wb") as f:
                    f.write(audio_data)
                audio_url = f"/api/ai-interview/audio/{audio_filename}"
        except Exception as e:
            print(f"TTS error: {e}")

        # Create interview record
        interview = AIInterview(
            user_id=1,
            cv_analysis_id=interview_data.cv_analysis_id,
            status="active",
            conversation_history=[{
                "role": "ai",
                "content": opening_message,
                "timestamp": datetime.utcnow().isoformat(),
                "audio_url": audio_url
            }]
        )

        db.add(interview)
        db.commit()
        db.refresh(interview)

        return InterviewResponse.model_validate(interview)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to start interview: {str(e)}"
        )
@router.get("/{interview_id}", response_model=InterviewResponse)
async def get_interview(
    interview_id: int,

    db: Session = Depends(get_db)
):
    """Get interview details"""
    try:
        interview = db.query(AIInterview).filter(
            AIInterview.id == interview_id,
            AI
        ).first()

        if not interview:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found"
            )

        return InterviewResponse.model_validate(interview)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
@router.post("/{interview_id}/message", response_model=AIMessageResponse)
async def send_message(
    interview_id: int,
    message_data: InterviewMessageRequest,

    db: Session = Depends(get_db)
):
    """Send user message and get AI response"""
    try:
        # Get interview
        interview = db.query(AIInterview).filter(
            AIInterview.id == interview_id,
            AI
        ).first()

        if not interview:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found"
            )

        if interview.status != "active":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Interview is not active"
            )

        # Get CV data
        cv_analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == interview.cv_analysis_id
        ).first()

        cv_data = {
            "full_name": cv_analysis.full_name,
            "skills": cv_analysis.skills,
            "work_experience": cv_analysis.work_experience,
            "overall_summary": cv_analysis.overall_summary
        }

        # Add user message to history
        user_message = {
            "role": "user",
            "content": message_data.message,
            "timestamp": datetime.utcnow().isoformat(),
            "audio_url": None
        }
        interview.conversation_history.append(user_message)

        # Generate AI response
        ai_response = ai_interview_service.process_user_response(
            cv_data,
            interview.conversation_history,
            message_data.message
        )

        # Generate audio for AI response
        audio_url = None
        try:
            audio_data = ai_interview_service.text_to_speech(ai_response)
            if audio_data:
                audio_filename = f"{uuid.uuid4()}.mp3"
                audio_path = os.path.join(AUDIO_DIR, audio_filename)
                with open(audio_path, "wb") as f:
                    f.write(audio_data)
                audio_url = f"/api/ai-interview/audio/{audio_filename}"
        except Exception as e:
            print(f"TTS error: {e}")

        # Add AI message to history
        ai_message = {
            "role": "ai",
            "content": ai_response,
            "timestamp": datetime.utcnow().isoformat(),
            "audio_url": audio_url
        }
        interview.conversation_history.append(ai_message)

        # Update interview
        interview.updated_at = datetime.utcnow()
        db.commit()

        return AIMessageResponse(
            message=ai_response,
            audio_url=audio_url,
            timestamp=datetime.utcnow()
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process message: {str(e)}"
        )
@router.post("/{interview_id}/end", response_model=InterviewResponse)
async def end_interview(
    interview_id: int,

    db: Session = Depends(get_db)
):
    """End interview and generate evaluation"""
    try:
        # Get interview
        interview = db.query(AIInterview).filter(
            AIInterview.id == interview_id,
            AI
        ).first()

        if not interview:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found"
            )

        # Get CV data
        cv_analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == interview.cv_analysis_id
        ).first()

        cv_data = {
            "full_name": cv_analysis.full_name,
            "overall_summary": cv_analysis.overall_summary
        }

        # Generate evaluation
        evaluation = ai_interview_service.evaluate_interview(
            cv_data,
            interview.conversation_history
        )

        # Update interview
        interview.status = "completed"
        interview.ended_at = datetime.utcnow()
        interview.interview_summary = evaluation.get("interview_summary")
        interview.evaluation_notes = evaluation.get("evaluation_notes")
        interview.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(interview)

        return InterviewResponse.model_validate(interview)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to end interview: {str(e)}"
        )
@router.get("/list", response_model=List[InterviewListItem])
async def list_interviews(

    db: Session = Depends(get_db)
):
    """Get all interviews for current user"""
    try:
        interviews = db.query(AIInterview).filter(
            AI
        ).order_by(AIInterview.created_at.desc()).all()

        result = []
        for interview in interviews:
            cv_analysis = db.query(CVAnalysis).filter(
                CVAnalysis.id == interview.cv_analysis_id
            ).first()

            result.append(InterviewListItem(
                id=interview.id,
                cv_analysis_id=interview.cv_analysis_id,
                candidate_name=cv_analysis.full_name if cv_analysis else None,
                status=interview.status,
                started_at=interview.started_at,
                ended_at=interview.ended_at
            ))

        return result

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
@router.get("/audio/{filename}")
async def get_audio(filename: str):
    """Serve audio file"""
    try:
        audio_path = os.path.join(AUDIO_DIR, filename)

        if not os.path.exists(audio_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Audio file not found"
            )

        with open(audio_path, "rb") as f:
            audio_data = f.read()

        return Response(
            content=audio_data,
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline"}
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
