from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Optional
import re
from app.schemas.job_matching import JobCreate, JobResponse, JobMatchResponse, MatchDetails

class JobMatchingService:
    def __init__(self, db: Session):
        self.db = db

    def create_job(self, job: JobCreate) -> JobResponse:
        """Create a new job posting"""
        query = text("""
            INSERT INTO jobs (
                title, department, location, employment_type,
                experience_required, required_skills, preferred_skills, description
            ) VALUES (
                :title, :department, :location, :employment_type,
                :experience_required, :required_skills, :preferred_skills, :description
            ) RETURNING *
        """)

        result = self.db.execute(query, {
            "title": job.title,
            "department": job.department,
            "location": job.location,
            "employment_type": job.employment_type,
            "experience_required": job.experience_required,
            "required_skills": job.required_skills,
            "preferred_skills": job.preferred_skills,
            "description": job.description
        })
        self.db.commit()

        row = result.fetchone()
        return JobResponse(
            id=row[0],
            title=row[1],
            department=row[2],
            location=row[3],
            employment_type=row[4],
            experience_required=row[5],
            required_skills=row[6] or [],
            preferred_skills=row[7] or [],
            description=row[8],
            created_at=row[9]
        )

    def get_all_jobs(self) -> List[JobResponse]:
        """Get all job postings"""
        query = text("SELECT * FROM jobs ORDER BY created_at DESC")
        result = self.db.execute(query)

        jobs = []
        for row in result:
            jobs.append(JobResponse(
                id=row[0],
                title=row[1],
                department=row[2],
                location=row[3],
                employment_type=row[4],
                experience_required=row[5],
                required_skills=row[6] or [],
                preferred_skills=row[7] or [],
                description=row[8],
                created_at=row[9]
            ))
        return jobs

    def get_job_by_id(self, job_id: int) -> Optional[JobResponse]:
        """Get a specific job posting"""
        query = text("SELECT * FROM jobs WHERE id = :job_id")
        result = self.db.execute(query, {"job_id": job_id})
        row = result.fetchone()

        if not row:
            return None

        return JobResponse(
            id=row[0],
            title=row[1],
            department=row[2],
            location=row[3],
            employment_type=row[4],
            experience_required=row[5],
            required_skills=row[6] or [],
            preferred_skills=row[7] or [],
            description=row[8],
            created_at=row[9]
        )

    def delete_job(self, job_id: int):
        """Delete a job posting"""
        query = text("DELETE FROM jobs WHERE id = :job_id")
        self.db.execute(query, {"job_id": job_id})
        self.db.commit()

    def extract_skills_from_text(self, text: str) -> List[str]:
        """Extract skills from text"""
        if not text:
            return []

        common_skills = [
            "javascript", "typescript", "python", "java", "c#", "c++", "php", "ruby", "go", "rust", "swift", "kotlin",
            "react", "angular", "vue", "next.js", "node.js", "express", "django", "flask", "spring", "asp.net",
            "html", "css", "sass", "tailwind", "bootstrap",
            "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
            "docker", "kubernetes", "aws", "azure", "gcp", "jenkins", "gitlab", "github actions",
            "git", "agile", "scrum", "rest api", "graphql", "microservices",
            "machine learning", "deep learning", "tensorflow", "pytorch", "data science",
            "figma", "sketch", "adobe xd", "photoshop", "illustrator"
        ]

        text_lower = text.lower()
        found_skills = set()

        for skill in common_skills:
            if skill.lower() in text_lower:
                found_skills.add(skill)

        # Extract comma-separated skills
        skill_matches = re.findall(r'(?:skills?|technologies?|tools?):\s*([^\n]+)', text, re.IGNORECASE)
        for match in skill_matches:
            skills = re.split(r'[,;]', match)
            for skill in skills:
                cleaned = skill.strip().lower()
                if 2 < len(cleaned) < 30:
                    found_skills.add(cleaned)

        return list(found_skills)

    def extract_experience_years(self, work_experience: str) -> int:
        """Extract years of experience from work experience text"""
        if not work_experience:
            return 0

        # Look for patterns like "5 years", "3+ years", "2-4 years"
        year_patterns = [
            r'(\d+)\+?\s*(?:years?|yıl)',
            r'(\d+)\s*-\s*(\d+)\s*(?:years?|yıl)'
        ]

        max_years = 0
        for pattern in year_patterns:
            matches = re.finditer(pattern, work_experience, re.IGNORECASE)
            for match in matches:
                years = int(match.group(1))
                if years > max_years:
                    max_years = years

        # Count job entries as fallback
        if max_years == 0:
            job_entries = len(re.split(r'\n\n|\n-', work_experience))
            max_years = min(job_entries * 2, 15)

        return max_years

    def normalize_location(self, location: str) -> str:
        """Normalize location string"""
        if not location:
            return ""

        normalized = location.lower().strip()

        city_mappings = {
            "istanbul": "istanbul",
            "İstanbul": "istanbul",
            "ankara": "ankara",
            "izmir": "izmir",
            "İzmir": "izmir",
            "bursa": "bursa",
            "antalya": "antalya",
            "adana": "adana",
            "konya": "konya",
            "gaziantep": "gaziantep",
            "remote": "remote",
            "uzaktan": "remote",
            "hybrid": "hybrid",
            "hibrit": "hybrid"
        }

        for key, value in city_mappings.items():
            if key.lower() in normalized:
                return value

        return normalized

    def calculate_match_score(self, cv_data: dict, job: JobResponse) -> dict:
        """Calculate match score between CV and job"""
        score = 0
        weights = {
            "skills": 50,
            "location": 25,
            "experience": 25
        }

        # Extract CV skills
        cv_skills_text = f"{cv_data.get('skills', '')} {cv_data.get('work_experience', '')} {cv_data.get('education_summary', '')}"
        cv_skills = self.extract_skills_from_text(cv_skills_text)

        # Skills matching
        required_skills = job.required_skills or []
        preferred_skills = job.preferred_skills or []
        all_job_skills = required_skills + preferred_skills

        matched_skills = []
        missing_skills = []

        for job_skill in all_job_skills:
            job_skill_lower = job_skill.lower().strip()
            is_matched = any(
                job_skill_lower in cv_skill.lower() or cv_skill.lower() in job_skill_lower
                for cv_skill in cv_skills
            )

            if is_matched:
                matched_skills.append(job_skill)
            else:
                missing_skills.append(job_skill)

        skills_match_percentage = round((len(matched_skills) / len(all_job_skills)) * 100) if all_job_skills else 0
        score += (skills_match_percentage / 100) * weights["skills"]

        # Location matching
        cv_location = self.normalize_location(cv_data.get('location', ''))
        job_location = self.normalize_location(job.location)

        location_match = (
            cv_location == job_location or
            job_location == "remote" or
            cv_location == "remote" or
            "hybrid" in job_location or
            "hybrid" in cv_location
        )

        if location_match:
            score += weights["location"]

        # Experience matching
        cv_experience_years = self.extract_experience_years(cv_data.get('work_experience', ''))
        job_experience_text = job.experience_required or ""

        experience_match = False
        exp_match = re.search(r'(\d+)', job_experience_text)

        if exp_match:
            required_years = int(exp_match.group(1))
            experience_match = cv_experience_years >= required_years
        else:
            experience_match = cv_experience_years > 0

        if experience_match:
            score += weights["experience"]
        elif cv_experience_years >= 1:
            score += weights["experience"] * 0.5

        return {
            "score": round(score),
            "details": {
                "location_match": location_match,
                "skills_match_percentage": skills_match_percentage,
                "experience_match": experience_match,
                "matched_skills": matched_skills,
                "missing_skills": missing_skills
            },
            "cv_skills": cv_skills,
            "experience_years": cv_experience_years
        }

    def match_cvs_to_job(self, job_id: int) -> List[JobMatchResponse]:
        """Match CVs to a job posting"""
        # Get job details
        job = self.get_job_by_id(job_id)
        if not job:
            raise ValueError("Job not found")

        # Get all completed CV analyses
        query = text("""
            SELECT id, full_name, email, phone_number, location, skills,
                   work_experience, education_summary
            FROM cv_analyses
            WHERE analysis_status = 'completed'
            AND full_name IS NOT NULL
        """)
        result = self.db.execute(query)

        matches = []
        for row in result:
            cv_data = {
                "id": row[0],
                "full_name": row[1],
                "email": row[2],
                "phone_number": row[3],
                "location": row[4],
                "skills": row[5],
                "work_experience": row[6],
                "education_summary": row[7]
            }

            match_result = self.calculate_match_score(cv_data, job)

            matches.append(JobMatchResponse(
                cv_id=cv_data["id"],
                full_name=cv_data["full_name"],
                email=cv_data["email"],
                phone_number=cv_data["phone_number"],
                location=cv_data["location"],
                skills=match_result["cv_skills"],
                experience_years=match_result["experience_years"],
                match_score=match_result["score"],
                match_details=MatchDetails(**match_result["details"])
            ))

        # Sort by match score and filter
        matches.sort(key=lambda x: x.match_score, reverse=True)
        return [m for m in matches if m.match_score >= 30][:10]
