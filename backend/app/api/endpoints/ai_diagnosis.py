from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
import requests
from app.core.config import settings

router = APIRouter()


class DiagnosisRequest(BaseModel):
    motor_data: Dict[str, Any]


class DiagnosisResponse(BaseModel):
    success: bool
    diagnosis: str


@router.post("/", response_model=DiagnosisResponse)
async def generate_ai_diagnosis(request: DiagnosisRequest):
    """Generate AI diagnosis for motor anomaly using OpenWebUI"""
    try:
        motor_data = request.motor_data

        prompt = f"""Sen bir endüstriyel motor arıza teşhis uzmanısın. Aşağıdaki motor verilerine göre detaylı bir arıza analizi yap:

Motor Verileri:
- Yük Yüzdesi: {motor_data.get('load_pct', 'N/A')}%
- Stator Akımı: {motor_data.get('stator_current_a', 'N/A')} A
- Sargı Sıcaklığı: {motor_data.get('winding_temp_c', 'N/A')}°C
- Rulman Sıcaklığı: {motor_data.get('bearing_temp_c', 'N/A')}°C
- Titreşim RMS: {motor_data.get('vibration_rms_mm_s', 'N/A')} mm/s
- Anomali Skoru: {motor_data.get('anomaly_score', 'N/A')}
- Güven Oranı: {motor_data.get('confidence', 'N/A')}%

Lütfen şu başlıklar altında detaylı bir rapor hazırla:

1. DURUM ÖZETİ: Motorun genel durumu
2. TESPİT EDİLEN SORUNLAR: Hangi parametrelerde anormallik var
3. OLASI ARIZALAR: Bu değerlere göre ne tür arızalar olabilir
4. ACİLİYET SEVİYESİ: Kritik/Yüksek/Orta/Düşük
5. ÖNERİLEN AKSIYONLAR: Ne yapılmalı
6. TAHMİNİ MÜDAHALE SÜRESİ: Tamir için gereken süre

Raporu Türkçe, profesyonel ve teknik bir dille yaz."""

        # Call OpenWebUI API (OpenAI compatible endpoint)
        headers = {
            "Authorization": f"Bearer {settings.OPENWEBUI_API_KEY}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": settings.OPENWEBUI_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": "Sen bir endüstriyel motor bakım ve arıza teşhis uzmanısın. Detaylı, teknik ve uygulanabilir raporlar hazırlarsın."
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

        # Extract diagnosis from OpenAI-compatible response
        if "choices" in result and len(result["choices"]) > 0:
            diagnosis = result["choices"][0]["message"]["content"]
        else:
            raise HTTPException(
                status_code=500,
                detail="Invalid response format from OpenWebUI"
            )

        if not diagnosis:
            raise HTTPException(
                status_code=500,
                detail="No response from OpenWebUI model"
            )

        return DiagnosisResponse(success=True, diagnosis=diagnosis)

    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to connect to OpenWebUI: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI diagnosis: {str(e)}"
        )
