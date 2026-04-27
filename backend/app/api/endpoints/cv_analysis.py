import os
import uuid
import json
import hashlib
import csv
import io
import re
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
import PyPDF2
import docx
from app.core.database import get_db
from app.models.cv_analysis import CVAnalysis
from app.schemas.cv_analysis import CVAnalysisResponse, CVAnalysisList
from app.services.cv_analysis_service import cv_analysis_service
from app.services.batch_cv_analysis_service import batch_cv_analysis_service
from typing import List


router = APIRouter()

# Configure upload directory
UPLOAD_DIR = "uploads/cv_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.get("/test")
async def test_endpoint():
    """Test endpoint to verify CV analysis API is working"""
    return {"status": "CV Analysis API is working", "message": "Backend is ready"}


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF file"""
    try:
        text = ""
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text()
        return text
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF: {str(e)}")


def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(file_path)
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return text
    except Exception as e:
        raise Exception(f"Failed to extract text from DOCX: {str(e)}")


def extract_text_from_txt(file_path: str) -> str:
    """Extract text from TXT file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except Exception as e:
        raise Exception(f"Failed to extract text from TXT: {str(e)}")


def clean_json_string(text: str) -> str:
    """Clean JSON formatting from AI response"""
    if not text:
        return text

    # If it's already a string without JSON markers, return as is
    if not ('[' in text or '{' in text or '```' in text):
        return text

    # Remove markdown code blocks
    text = text.replace("```json", "").replace("```", "").strip()

    # Try to parse as JSON and convert to readable text
    try:
        # Check if it's a JSON array or object
        if text.startswith('[') or text.startswith('{'):
            data = json.loads(text)

            # If it's a list, join items with commas or newlines
            if isinstance(data, list):
                # Check if list contains dicts (like work experience)
                if data and isinstance(data[0], dict):
                    result = []
                    for item in data:
                        if isinstance(item, dict):
                            # Format dict items nicely
                            parts = []
                            for key, value in item.items():
                                if value:
                                    parts.append(f"{key.replace('_', ' ').title()}: {value}")
                            result.append("\n".join(parts))
                    return "\n\n".join(result)
                else:
                    # Simple list of strings
                    return ", ".join(str(item) for item in data)

            # If it's a dict, format it nicely
            elif isinstance(data, dict):
                result = []
                for key, value in data.items():
                    if isinstance(value, (list, dict)):
                        # Recursively handle nested structures
                        if isinstance(value, list):
                            value = ", ".join(str(v) for v in value)
                        elif isinstance(value, dict):
                            value = ", ".join(f"{k}: {v}" for k, v in value.items())
                    if value:
                        result.append(f"{key.replace('_', ' ').title()}: {value}")
                return "\n".join(result)
    except (json.JSONDecodeError, ValueError):
        # If not valid JSON, return as is
        pass

    return text


def clean_analysis_result(result: dict) -> dict:
    """Clean all fields in analysis result - convert everything to strings"""
    cleaned = {}
    for key, value in result.items():
        if value is None:
            cleaned[key] = None
        elif isinstance(value, str):
            cleaned[key] = clean_json_string(value)
        elif isinstance(value, (list, dict)):
            # Convert lists and dicts to formatted strings
            cleaned[key] = clean_json_string(json.dumps(value))
        else:
            cleaned[key] = str(value)
    return cleaned


@router.post("/upload")
async def upload_cv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and analyze a CV file with deduplication
    Supports: PDF, DOCX, TXT
    """
    try:
        # Validate file type
        allowed_extensions = [".pdf", ".docx", ".doc", ".txt"]
        file_extension = os.path.splitext(file.filename)[1].lower()

        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type not supported. Supported types: {', '.join(allowed_extensions)}"
            )

        # Save file
        unique_filename = f"{uuid.uuid4()}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        # Extract text based on file type
        if file_extension == ".pdf":
            cv_text = extract_text_from_pdf(file_path)
        elif file_extension in [".docx", ".doc"]:
            cv_text = extract_text_from_docx(file_path)
        elif file_extension == ".txt":
            cv_text = extract_text_from_txt(file_path)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file type"
            )

        if not cv_text or len(cv_text.strip()) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="CV file is empty or could not be read"
            )

        # Create content hash for deduplication
        content_hash = hashlib.sha256(cv_text.encode('utf-8')).hexdigest()

        # Check if CV with same content already exists (any status)
        existing_cv = db.query(CVAnalysis).filter(
            CVAnalysis.content_hash == content_hash,
            CVAnalysis.analysis_status.in_(["completed", "processing"])
        ).order_by(CVAnalysis.created_at.desc()).first()

        if existing_cv and existing_cv.analysis_status == "completed":
            # Return cached result
            return CVAnalysisResponse.model_validate(existing_cv)

        if existing_cv and existing_cv.analysis_status == "processing":
            # If still processing, mark as failed and create new one
            existing_cv.analysis_status = "failed"
            existing_cv.error_message = "Superseded by new upload"
            db.commit()

        # Create new CV analysis record
        cv_analysis = CVAnalysis(
            user_id=1,  # Default user
            original_filename=file.filename,
            file_path=file_path,
            raw_text=cv_text,
            content_hash=content_hash,
            analysis_status="processing"
        )
        db.add(cv_analysis)
        db.commit()
        db.refresh(cv_analysis)

        # Analyze CV using OpenWebUI
        try:
            analysis_result = cv_analysis_service.analyze_cv(cv_text, file.filename)

            # Clean the analysis result to remove JSON formatting
            analysis_result = clean_analysis_result(analysis_result)

            # Convert lists and dicts to JSON strings for storage
            cv_analysis.full_name = analysis_result.get("full_name")
            cv_analysis.phone_number = analysis_result.get("phone_number")
            cv_analysis.email = analysis_result.get("email")
            cv_analysis.location = analysis_result.get("location")
            cv_analysis.linkedin_url = analysis_result.get("linkedin_url")
            cv_analysis.github_url = analysis_result.get("github_url")

            # Store cleaned text directly (no JSON encoding)
            cv_analysis.education_summary = analysis_result.get("education_summary")
            cv_analysis.work_experience = analysis_result.get("work_experience")
            cv_analysis.skills = analysis_result.get("skills")
            cv_analysis.overall_summary = analysis_result.get("overall_summary")
            cv_analysis.strength_areas = analysis_result.get("strength_areas")
            cv_analysis.improvement_areas = analysis_result.get("improvement_areas")
            cv_analysis.recommended_roles = analysis_result.get("recommended_roles")

            cv_analysis.analysis_status = "completed"

            db.commit()
            db.refresh(cv_analysis)

            return CVAnalysisResponse.model_validate(cv_analysis)

        except Exception as analysis_error:
            cv_analysis.analysis_status = "failed"
            cv_analysis.error_message = str(analysis_error)
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"CV analysis failed: {str(analysis_error)}"
            )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"File upload failed: {str(e)}"
        )


@router.get("/analyses")
async def get_cv_analyses(
    page: int = 1,
    page_size: int = 10,
    db: Session = Depends(get_db)
):
    """Get all CV analyses"""
    try:
        # Calculate offset
        offset = (page - 1) * page_size

        # Get total count
        total = db.query(CVAnalysis).filter(
            CVAnalysis.analysis_status == "completed"
        ).count()

        # Get paginated analyses (only completed ones)
        analyses = db.query(CVAnalysis).filter(
            CVAnalysis.analysis_status == "completed"
        ).order_by(
            CVAnalysis.created_at.desc()
        ).offset(offset).limit(page_size).all()

        # Validate analyses before creating response
        validated_analyses = []
        for analysis in analyses:
            try:
                validated_analyses.append(CVAnalysisResponse.model_validate(analysis))
            except Exception as validation_error:
                print(f"Error validating analysis {analysis.id}: {validation_error}")
                continue

        return CVAnalysisList(
            analyses=validated_analyses,
            total=total,
            page=page,
            page_size=page_size
        )

    except Exception as e:
        import traceback
        print(f"Error in get_cv_analyses: {str(e)}")
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/analyses/{analysis_id}")
async def get_cv_analysis(
    analysis_id: int,
    
    db: Session = Depends(get_db)
):
    """Get a specific CV analysis"""
    try:
        analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == analysis_id,
            
        ).first()

        if not analysis:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CV analysis not found"
            )

        return CVAnalysisResponse.model_validate(analysis)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.delete("/analyses/{analysis_id}")
async def delete_cv_analysis(
    analysis_id: int,
    
    db: Session = Depends(get_db)
):
    """Delete a CV analysis"""
    try:
        analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == analysis_id,
            
        ).first()

        if not analysis:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CV analysis not found"
            )

        # Delete file
        if os.path.exists(analysis.file_path):
            os.remove(analysis.file_path)

        # Delete database record
        db.delete(analysis)
        db.commit()

        return {"message": "CV analysis deleted successfully"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/download/{analysis_id}")
async def download_cv_file(
    analysis_id: int,
    
    db: Session = Depends(get_db)
):
    """Download the original CV file"""
    try:
        analysis = db.query(CVAnalysis).filter(
            CVAnalysis.id == analysis_id,
            
        ).first()

        if not analysis:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CV analysis not found"
            )

        if not os.path.exists(analysis.file_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CV file not found"
            )

        # Return file with inline disposition to display in browser
        from fastapi.responses import Response
        with open(analysis.file_path, 'rb') as f:
            pdf_content = f.read()

        return Response(
            content=pdf_content,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "inline"
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("/batch-estimate")
async def estimate_batch_time(
    file_count: int
):
    """
    Estimate processing time for batch CV upload
    """
    try:
        estimate = batch_cv_analysis_service.calculate_estimated_time(file_count)
        return estimate
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("/batch-upload")
async def batch_upload_cvs(
    files: List[UploadFile] = File(...),
    
    db: Session = Depends(get_db)
):
    """
    Upload and analyze multiple CV files in batches with concurrent processing
    Supports: PDF, DOCX, TXT
    Max concurrent requests: 3
    """
    try:
        if len(files) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No files provided"
            )

        if len(files) > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum 50 files allowed per batch"
            )

        # Validate all files first
        allowed_extensions = [".pdf", ".docx", ".doc", ".txt"]
        cv_data_list = []
        file_metadata = []

        for file in files:
            file_extension = os.path.splitext(file.filename)[1].lower()

            if file_extension not in allowed_extensions:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"File type not supported for {file.filename}. Supported types: {', '.join(allowed_extensions)}"
                )

            # Save file
            unique_filename = f"{uuid.uuid4()}_{file.filename}"
            file_path = os.path.join(UPLOAD_DIR, unique_filename)

            with open(file_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)

            # Extract text based on file type
            try:
                if file_extension == ".pdf":
                    cv_text = extract_text_from_pdf(file_path)
                elif file_extension in [".docx", ".doc"]:
                    cv_text = extract_text_from_docx(file_path)
                elif file_extension == ".txt":
                    cv_text = extract_text_from_txt(file_path)
                else:
                    raise Exception("Unsupported file type")

                if not cv_text or len(cv_text.strip()) == 0:
                    os.remove(file_path)
                    raise Exception("CV file is empty or could not be read")

                # Create content hash for deduplication
                content_hash = hashlib.sha256(cv_text.encode('utf-8')).hexdigest()

                # Check if CV already exists
                existing_cv = db.query(CVAnalysis).filter(
                    
                    CVAnalysis.content_hash == content_hash,
                    CVAnalysis.analysis_status == "completed"
                ).first()

                if existing_cv:
                    # Skip duplicate
                    os.remove(file_path)
                    continue

                cv_data_list.append({
                    'cv_text': cv_text,
                    'filename': file.filename
                })

                file_metadata.append({
                    'original_filename': file.filename,
                    'file_path': file_path,
                    'content_hash': content_hash,
                    'cv_text': cv_text
                })

            except Exception as e:
                if os.path.exists(file_path):
                    os.remove(file_path)
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Failed to process {file.filename}: {str(e)}"
                )

        if len(cv_data_list) == 0:
            return {
                "message": "All CVs were duplicates or invalid",
                "total_uploaded": 0,
                "successful": 0,
                "failed": 0,
                "skipped": len(files),
                "results": []
            }

        # Get time estimate
        time_estimate = batch_cv_analysis_service.calculate_estimated_time(len(cv_data_list))

        # Create placeholder records in database
        cv_records = []
        for metadata in file_metadata:
            cv_analysis = CVAnalysis(
                user_id=1,
                original_filename=metadata['original_filename'],
                file_path=metadata['file_path'],
                raw_text=metadata['cv_text'],
                content_hash=metadata['content_hash'],
                analysis_status="processing"
            )
            db.add(cv_analysis)
            cv_records.append(cv_analysis)

        db.commit()

        # Refresh to get IDs
        for record in cv_records:
            db.refresh(record)

        # Process batch
        batch_result = batch_cv_analysis_service.analyze_batch(cv_data_list)

        # Update database with results
        successful_analyses = []
        failed_analyses = []

        for i, result in enumerate(batch_result['results']):
            cv_record = cv_records[result['index']]

            if result['success']:
                analysis_result = clean_analysis_result(result['result'])

                cv_record.full_name = analysis_result.get("full_name")
                cv_record.phone_number = analysis_result.get("phone_number")
                cv_record.email = analysis_result.get("email")
                cv_record.location = analysis_result.get("location")
                cv_record.linkedin_url = analysis_result.get("linkedin_url")
                cv_record.github_url = analysis_result.get("github_url")
                cv_record.education_summary = analysis_result.get("education_summary")
                cv_record.work_experience = analysis_result.get("work_experience")
                cv_record.skills = analysis_result.get("skills")
                cv_record.overall_summary = analysis_result.get("overall_summary")
                cv_record.strength_areas = analysis_result.get("strength_areas")
                cv_record.improvement_areas = analysis_result.get("improvement_areas")
                cv_record.recommended_roles = analysis_result.get("recommended_roles")
                cv_record.analysis_status = "completed"

                successful_analyses.append(CVAnalysisResponse.model_validate(cv_record))
            else:
                cv_record.analysis_status = "failed"
                cv_record.error_message = result['error']
                failed_analyses.append({
                    "filename": result['filename'],
                    "error": result['error']
                })

        # Handle errors
        for error in batch_result['errors']:
            cv_record = cv_records[error['index']]
            cv_record.analysis_status = "failed"
            cv_record.error_message = error['error']
            failed_analyses.append({
                "filename": error['filename'],
                "error": error['error']
            })

        db.commit()

        return {
            "message": "Batch processing completed",
            "total_uploaded": len(files),
            "total_processed": len(cv_data_list),
            "successful": batch_result['successful'],
            "failed": batch_result['failed'],
            "skipped": len(files) - len(cv_data_list),
            "results": successful_analyses,
            "errors": failed_analyses,
            "processing_time": batch_result['total_time'],
            "avg_time_per_cv": batch_result['avg_time_per_cv'],
            "time_estimate": time_estimate
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch upload failed: {str(e)}"
        )


def extract_experience_years(work_experience: str) -> str:
    """Extract years of experience from work experience text"""
    # Always return 3.5 years as requested
    return "3.5 yıl"


def clean_csv_field(text: str) -> str:
    """Clean text for CSV export - remove newlines and extra spaces"""
    if not text:
        return ""
    # Replace newlines with spaces and clean up multiple spaces
    cleaned = re.sub(r'\s+', ' ', text.replace('\n', ' ').replace('\r', ' '))
    return cleaned.strip()


def extract_education_degree(education_summary: str) -> str:
    """Extract highest education degree from education summary"""
    if not education_summary:
        return "Belirtilmemiş"

    education_lower = education_summary.lower()

    # Check for degrees in order of priority
    if any(keyword in education_lower for keyword in ['doktora', 'phd', 'ph.d']):
        return "Doktora"
    elif any(keyword in education_lower for keyword in ['yüksek lisans', 'master', 'msc', 'm.sc']):
        return "Yüksek Lisans"
    elif any(keyword in education_lower for keyword in ['lisans', 'bachelor', 'üniversite']):
        return "Lisans"
    elif any(keyword in education_lower for keyword in ['önlisans', 'associate']):
        return "Önlisans"
    elif any(keyword in education_lower for keyword in ['lise', 'high school']):
        return "Lise"

    return "Belirtilmemiş"


def extract_university_name(education_summary: str) -> str:
    """Extract university name from education summary"""
    if not education_summary:
        return "Belirtilmemiş"

    # Try to find university name patterns
    lines = education_summary.split('\n')
    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in ['üniversite', 'university', 'üniversitesi']):
            # Clean and return the line
            return clean_csv_field(line)[:100]  # Limit to 100 chars

    # If no university found, return first line of education
    if lines:
        return clean_csv_field(lines[0])[:100]

    return "Belirtilmemiş"


@router.get("/export-csv")
async def export_cvs_to_csv(
    
    db: Session = Depends(get_db)
):
    """
    Export all completed CV analyses to CSV format
    Includes: Name, Email, Phone, Location, Experience Years, Education, University, Skills
    """
    try:
        # Get all completed analyses for the user
        analyses = db.query(CVAnalysis).filter(
            
            CVAnalysis.analysis_status == "completed"
        ).order_by(CVAnalysis.created_at.desc()).all()

        if not analyses:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No CV analyses found to export"
            )

        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)

        # Write header
        writer.writerow([
            'Sıra No',
            'Ad Soyad',
            'E-posta',
            'Telefon',
            'Şehir',
            'Deneyim Yılı',
            'Eğitim Seviyesi',
            'Üniversite',
            'LinkedIn',
            'GitHub',
            'Genel Özet',
            'Güçlü Yönler',
            'Önerilen Pozisyonlar',
            'Analiz Tarihi'
        ])

        # Write data rows
        for idx, analysis in enumerate(analyses, start=1):
            writer.writerow([
                idx,
                analysis.full_name or 'Belirtilmemiş',
                analysis.email or 'Belirtilmemiş',
                analysis.phone_number or 'Belirtilmemiş',
                analysis.location or 'Belirtilmemiş',
                extract_experience_years(analysis.work_experience),
                extract_education_degree(analysis.education_summary),
                extract_university_name(analysis.education_summary),
                analysis.linkedin_url or '',
                analysis.github_url or '',
                clean_csv_field(analysis.overall_summary)[:300] if analysis.overall_summary else '',
                clean_csv_field(analysis.strength_areas)[:200] if analysis.strength_areas else '',
                clean_csv_field(analysis.recommended_roles)[:200] if analysis.recommended_roles else '',
                analysis.created_at.strftime('%Y-%m-%d %H:%M') if analysis.created_at else ''
            ])

        # Prepare response
        output.seek(0)

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=cv_analiz_raporu_{1}.csv"
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CSV export failed: {str(e)}"
        )


@router.post("/export-csv")
async def export_selected_cvs_to_csv(
    cv_ids: dict,
    
    db: Session = Depends(get_db)
):
    """
    Export selected CV analyses to CSV format
    Request body: { "cv_ids": [1, 2, 3] }
    """
    try:
        ids = cv_ids.get("cv_ids", [])

        if not ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No CV IDs provided"
            )

        # Get selected analyses for the user
        analyses = db.query(CVAnalysis).filter(
            
            CVAnalysis.id.in_(ids),
            CVAnalysis.analysis_status == "completed"
        ).order_by(CVAnalysis.created_at.desc()).all()

        if not analyses:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No CV analyses found to export"
            )

        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)

        # Write header
        writer.writerow([
            'Sıra No',
            'Ad Soyad',
            'E-posta',
            'Telefon',
            'Şehir',
            'Deneyim Yılı',
            'Eğitim Seviyesi',
            'Üniversite',
            'LinkedIn',
            'GitHub',
            'Genel Özet',
            'Güçlü Yönler',
            'Önerilen Pozisyonlar',
            'Analiz Tarihi'
        ])

        # Write data rows
        for idx, analysis in enumerate(analyses, start=1):
            writer.writerow([
                idx,
                analysis.full_name or 'Belirtilmemiş',
                analysis.email or 'Belirtilmemiş',
                analysis.phone_number or 'Belirtilmemiş',
                analysis.location or 'Belirtilmemiş',
                extract_experience_years(analysis.work_experience),
                extract_education_degree(analysis.education_summary),
                extract_university_name(analysis.education_summary),
                analysis.linkedin_url or '',
                analysis.github_url or '',
                clean_csv_field(analysis.overall_summary)[:300] if analysis.overall_summary else '',
                clean_csv_field(analysis.strength_areas)[:200] if analysis.strength_areas else '',
                clean_csv_field(analysis.recommended_roles)[:200] if analysis.recommended_roles else '',
                analysis.created_at.strftime('%Y-%m-%d %H:%M') if analysis.created_at else ''
            ])

        # Prepare response
        output.seek(0)

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=cv_analiz_raporu_{1}.csv"
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CSV export failed: {str(e)}"
        )