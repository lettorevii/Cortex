from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import random

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.competitor_analysis import CompetitorAnalysis

router = APIRouter()


def generate_mock_analysis(competitors: List[str], category: str) -> dict:
    """Generate realistic mock analysis data"""

    mock_competitors = []
    for username in competitors:
        # Generate realistic follower counts
        follower_count = random.randint(5000, 150000)
        engagement_rate = round(random.uniform(2.5, 8.5), 2)
        growth_rate = round(random.uniform(5, 25), 1)

        mock_competitors.append({
            "username": username,
            "follower_count": follower_count,
            "engagement_rate": engagement_rate,
            "growth_rate": growth_rate,
            "posting_frequency": random.choice(["Günde 1-2", "Günde 3-5", "Haftada 5-7"]),
            "content_types": random.sample(["Reels", "Carousel", "Story", "IGTV", "Live"], k=3),
            "ad_highlights": [
                f"Güçlü görsel içerik stratejisi",
                f"Yüksek etkileşim oranı (%{engagement_rate})",
                f"Düzenli içerik paylaşımı",
                f"Hedef kitle ile güçlü bağ"
            ],
            "growth_trend": f"Son 3 ayda %{growth_rate} büyüme gösterdi. Tutarlı içerik stratejisi ile organik takipçi artışı sağlıyor."
        })

    # Generate differentiation strategies
    strategies = [
        "Daha kişisel ve otantik içerikler oluşturun",
        "Video içerik oranını artırın (Reels öncelikli)",
        "Kullanıcı kaynaklı içerik (UGC) stratejisi geliştirin",
        "Influencer işbirlikleri yapın",
        "Etkileşimli story formatları kullanın (anket, soru-cevap)",
        "Niche bir hedef kitleye odaklanın"
    ]

    # Generate opportunities
    opportunities = [
        {
            "title": "Video İçerik Fırsatı",
            "description": "Rakipleriniz video içerikte zayıf. Reels ve IGTV ile öne çıkabilirsiniz.",
            "impact": "high"
        },
        {
            "title": "Etkileşim Optimizasyonu",
            "description": "Story etkileşim araçlarını daha aktif kullanarak topluluk oluşturabilirsiniz.",
            "impact": "medium"
        },
        {
            "title": "İçerik Takvimi",
            "description": "Daha düzenli paylaşım yaparak algoritma avantajı sağlayabilirsiniz.",
            "impact": "high"
        }
    ]

    return {
        "competitors": mock_competitors,
        "differentiation_strategies": random.sample(strategies, k=4),
        "market_opportunities": opportunities,
        "summary": f"{category} kategorisinde {len(competitors)} rakip analiz edildi. Ortalama etkileşim oranı %{round(sum(c['engagement_rate'] for c in mock_competitors) / len(mock_competitors), 2)}."
    }


class CompetitorAnalysisCreate(BaseModel):
    business_category: str
    instagram_followers: str
    ad_budget: str
    target_audience: Optional[str] = None
    business_goals: Optional[str] = None
    content_type: Optional[str] = None
    posting_frequency: Optional[str] = None
    competitor_input_method: str
    competitors: Optional[List[str]] = None
    product_description: Optional[str] = None


class CompetitorAnalysisResponse(BaseModel):
    id: int
    business_category: str
    instagram_followers: str
    ad_budget: str
    target_audience: Optional[str]
    business_goals: Optional[str]
    content_type: Optional[str]
    posting_frequency: Optional[str]
    competitor_input_method: str
    competitors: Optional[List[str]]
    analysis_status: str
    analysis_results: Optional[dict]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


@router.post("/competitor-analysis", response_model=CompetitorAnalysisResponse)
async def create_competitor_analysis(
    data: CompetitorAnalysisCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """Create a new competitor analysis with mock data"""

    # Use user_id if authenticated, otherwise use a default test user
    user_id = current_user.id if current_user else 1

    # Generate mock analysis immediately
    mock_results = generate_mock_analysis(data.competitors or [], data.business_category)

    analysis = CompetitorAnalysis(
        user_id=user_id,
        business_category=data.business_category,
        instagram_followers=data.instagram_followers,
        ad_budget=data.ad_budget,
        target_audience=data.target_audience,
        business_goals=data.business_goals,
        content_type=data.content_type,
        posting_frequency=data.posting_frequency,
        competitor_input_method=data.competitor_input_method,
        competitors=data.competitors,
        analysis_status="completed",
        analysis_results=mock_results
    )

    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return analysis


@router.get("/competitor-analysis", response_model=List[CompetitorAnalysisResponse])
async def get_competitor_analyses(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
):
    """Get all competitor analyses for the current user"""

    # Use user_id if authenticated, otherwise use a default test user
    user_id = current_user.id if current_user else 1

    analyses = db.query(CompetitorAnalysis).filter(
        CompetitorAnalysis.user_id == user_id
    ).offset(skip).limit(limit).all()

    return analyses


@router.get("/competitor-analysis/{analysis_id}", response_model=CompetitorAnalysisResponse)
async def get_competitor_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """Get a specific competitor analysis"""

    # Use user_id if authenticated, otherwise use a default test user
    user_id = current_user.id if current_user else 1

    analysis = db.query(CompetitorAnalysis).filter(
        CompetitorAnalysis.id == analysis_id,
        CompetitorAnalysis.user_id == user_id
    ).first()

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Competitor analysis not found"
        )

    return analysis
