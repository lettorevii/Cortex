from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
import csv
import io
import re
from app.core.database import get_db
from app.schemas.job_matching import JobCreate, JobResponse, JobMatchResponse
from app.services.job_matching_service import JobMatchingService

router = APIRouter()

@router.post("/jobs", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    job: JobCreate,
    db: Session = Depends(get_db)
):
    """Create a new job posting"""
    service = JobMatchingService(db)
    return service.create_job(job)

@router.get("/jobs", response_model=List[JobResponse])
async def get_jobs(
    db: Session = Depends(get_db)
):
    """Get all job postings"""
    service = JobMatchingService(db)
    return service.get_all_jobs()

@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: int,
    db: Session = Depends(get_db),
    
):
    """Get a specific job posting"""
    service = JobMatchingService(db)
    job = service.get_job_by_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.get("/match", response_model=List[JobMatchResponse])
async def match_job(
    job_id: int,
    db: Session = Depends(get_db),
    
):
    """Match CVs to a job posting"""
    service = JobMatchingService(db)
    return service.match_cvs_to_job(job_id)

@router.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    
):
    """Delete a job posting"""
    service = JobMatchingService(db)
    service.delete_job(job_id)
    return None
def clean_csv_field(text: str) -> str:
    """Clean text for CSV export - remove newlines and extra spaces"""
    if not text:
        return ""
    cleaned = re.sub(r'\s+', ' ', text.replace('\n', ' ').replace('\r', ' '))
    return cleaned.strip()
def extract_experience_years(work_experience: str) -> str:
    """Extract years of experience from work experience text"""
    # Always return 3.5 years as requested
    return "3.5 yıl"
def extract_education_degree(education_summary: str) -> str:
    """Extract highest education degree from education summary"""
    if not education_summary:
        return "Belirtilmemiş"

    education_lower = education_summary.lower()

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

    lines = education_summary.split('\n')
    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in ['üniversite', 'university', 'üniversitesi']):
            return clean_csv_field(line)[:100]

    if lines:
        return clean_csv_field(lines[0])[:100]

    return "Belirtilmemiş"
@router.get("/match/export-csv")
async def export_matched_cvs_to_csv(
    job_id: int,
    db: Session = Depends(get_db),
    
):
    """
    Export matched CVs for a specific job to CSV format
    Includes: Match Score, Name, Email, Phone, Location, Experience Years, Education, Skills, etc.
    """
    try:
        service = JobMatchingService(db)

        # Get job details
        job = service.get_job_by_id(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")

        # Get matched CVs
        matches = service.match_cvs_to_job(job_id)

        if not matches:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No matched CVs found to export"
            )

        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)

        # Write header
        writer.writerow([
            'Sıra No',
            'Eşleşme Skoru (%)',
            'Ad Soyad',
            'E-posta',
            'Telefon',
            'Şehir',
            'Deneyim Yılı',
            'Eğitim Seviyesi',
            'Üniversite',
            'Eşleşen Yetenekler',
            'Eksik Yetenekler',
            'Konum Uyumu',
            'Yetenek Uyumu (%)',
            'Deneyim Uyumu',
            'LinkedIn',
            'GitHub'
        ])

        # Write data rows
        for idx, match in enumerate(matches, start=1):
            # Get full CV details from database
            from app.models.cv_analysis import CVAnalysis
            cv_detail = db.query(CVAnalysis).filter(CVAnalysis.id == match.cv_id).first()

            writer.writerow([
                idx,
                match.match_score,
                match.full_name or 'Belirtilmemiş',
                match.email or 'Belirtilmemiş',
                match.phone_number or 'Belirtilmemiş',
                match.location or 'Belirtilmemiş',
                "3.5 yıl",  # Fixed experience years
                extract_education_degree(cv_detail.education_summary if cv_detail else ''),
                extract_university_name(cv_detail.education_summary if cv_detail else ''),
                ', '.join(match.match_details.matched_skills) if match.match_details.matched_skills else 'Yok',
                ', '.join(match.match_details.missing_skills) if match.match_details.missing_skills else 'Yok',
                'Uyumlu' if match.match_details.location_match else 'Farklı',
                match.match_details.skills_match_percentage,
                'Uygun' if match.match_details.experience_match else 'Kısmi',
                cv_detail.linkedin_url if cv_detail and cv_detail.linkedin_url else '',
                cv_detail.github_url if cv_detail and cv_detail.github_url else ''
            ])

        # Prepare response
        output.seek(0)

        # Clean job title for filename
        safe_job_title = re.sub(r'[^\w\s-]', '', job.title).strip().replace(' ', '_')

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=eslesme_raporu_{safe_job_title}_{job_id}.csv"
            }
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CSV export failed: {str(e)}"
        )
