from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import requests
from app.core.database import get_db
from app.core.config import settings
from app.models.lifetime_prediction import LifetimePrediction
from app.schemas.lifetime import LifetimePredictionCreate, LifetimePredictionResponse

router = APIRouter()


@router.post("/", response_model=LifetimePredictionResponse)
async def create_lifetime_prediction(
    request: LifetimePredictionCreate,
    db: Session = Depends(get_db)
):
    """Motor için ömür tahmini raporu oluştur"""
    try:
        motor_data = request.motor_data

        # AI için prompt hazırla
        prompt = f"""Sen bir endüstriyel motor ömür tahmini uzmanısın. Aşağıdaki motor verilerine göre detaylı bir ömür tahmini analizi yap:

Motor Bilgileri:
- Motor ID: {request.motor_id}
- Motor Adı: {request.motor_name}

Anlık Motor Verileri:
- Yük Yüzdesi: {motor_data.get('load_pct', 'N/A')}%
- Stator Akımı: {motor_data.get('stator_current_a', 'N/A')} A
- Sargı Sıcaklığı: {motor_data.get('winding_temp_c', 'N/A')}°C
- Rulman Sıcaklığı: {motor_data.get('bearing_temp_c', 'N/A')}°C
- Titreşim RMS: {motor_data.get('vibration_rms_mm_s', 'N/A')} mm/s
- Titreşim Tepe: {motor_data.get('vibration_peak_g', 'N/A')} g
- Sağlık Skoru: {motor_data.get('health_score', 'N/A')}%
- Toplam Çalışma Saati: {motor_data.get('cumulative_run_hours', 'N/A')} saat
- Bozulma Aşaması: {motor_data.get('degradation_stage', 'N/A')}
- Hata Tipi: {motor_data.get('fault_type', 'N/A')}
- Hata Şiddeti: {motor_data.get('fault_severity', 'N/A')}

Lütfen şu başlıklar altında detaylı bir ömür tahmini raporu hazırla:

1. GENEL DURUM DEĞERLENDİRMESİ
   - Motorun mevcut sağlık durumu
   - Kritik parametrelerin analizi

2. ÖMÜR TAHMİNİ
   - Tahmini kalan çalışma ömrü (saat cinsinden)
   - Tahmin güven oranı (%)
   - Tahminin dayandığı faktörler

3. RİSK ANALİZİ
   - Tespit edilen risk faktörleri
   - Bozulma trendleri
   - Kritik eşik değerlere yakınlık

4. BAKIM ÖNERİLERİ
   - Önleyici bakım önerileri
   - İzlenmesi gereken parametreler
   - Bakım öncelik sırası

5. UZUN VADELİ PLANLAMA
   - Yedek parça ihtiyacı
   - Değişim zamanlaması önerisi
   - Maliyet optimizasyonu tavsiyeleri

Raporu Türkçe, profesyonel ve teknik bir dille yaz. Sayısal tahminlerde net rakamlar ver."""

        # OpenWebUI API çağrısı
        headers = {
            "Authorization": f"Bearer {settings.OPENWEBUI_API_KEY}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": settings.OPENWEBUI_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": "Sen bir endüstriyel motor ömür tahmini ve bakım planlama uzmanısın. Detaylı, teknik ve uygulanabilir ömür tahmini raporları hazırlarsın."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False
        }

        response = requests.post(
            f"{settings.OPENWEBUI_API_URL}/api/chat/completions",
            headers=headers,
            json=payload,
            timeout=120
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=500,
                detail=f"OpenWebUI API error: {response.status_code} - {response.text}"
            )

        result = response.json()

        # AI yanıtını çıkar
        if "choices" in result and len(result["choices"]) > 0:
            ai_prediction = result["choices"][0]["message"]["content"]
        else:
            raise HTTPException(
                status_code=500,
                detail="Invalid response format from OpenWebUI"
            )

        if not ai_prediction:
            raise HTTPException(
                status_code=500,
                detail="No response from OpenWebUI model"
            )

        # Veritabanına kaydet
        prediction = LifetimePrediction(
            motor_id=request.motor_id,
            motor_name=request.motor_name,
            motor_data=motor_data,
            ai_prediction=ai_prediction,
            predicted_lifetime_hours=None,  # AI yanıtından parse edilebilir
            confidence_score=None  # AI yanıtından parse edilebilir
        )
        db.add(prediction)
        db.commit()
        db.refresh(prediction)

        return prediction

    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to connect to OpenWebUI: {str(e)}"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create lifetime prediction: {str(e)}"
        )


@router.get("/", response_model=List[LifetimePredictionResponse])
async def get_lifetime_predictions(
    motor_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Tüm ömür tahmini raporlarını getir"""
    try:
        query = db.query(LifetimePrediction)

        if motor_id:
            query = query.filter(LifetimePrediction.motor_id == motor_id)

        predictions = query.order_by(LifetimePrediction.created_at.desc()).all()
        return predictions
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch lifetime predictions: {str(e)}"
        )


@router.get("/{prediction_id}", response_model=LifetimePredictionResponse)
async def get_lifetime_prediction(
    prediction_id: int,
    db: Session = Depends(get_db)
):
    """Belirli bir ömür tahmini raporunu getir"""
    prediction = db.query(LifetimePrediction).filter(
        LifetimePrediction.id == prediction_id
    ).first()

    if not prediction:
        raise HTTPException(status_code=404, detail="Lifetime prediction not found")

    return prediction
