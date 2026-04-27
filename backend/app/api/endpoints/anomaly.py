import os
import sys
import pandas as pd
import numpy as np
from fastapi import APIRouter, HTTPException, status
from typing import Optional

# Model modülünü import etmek için path ekle
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../..'))

from app.schemas.anomaly import (
    MotorDataInput,
    AnomalyPredictionResponse,
    BatchMotorDataInput,
    BatchPredictionResponse,
    BatchPredictionItem,
    ModelStatusResponse,
    FeatureImportanceResponse,
)

router = APIRouter()

# ---------------------------------------------------------------------------
# Model singleton – uygulama ayağa kalkarken bir kez yüklenir
# ---------------------------------------------------------------------------
_detector = None
_MODEL_PATH = os.path.join(os.path.dirname(__file__), "../../../motor_anomaly_model.pkl")


def _get_detector():
    """Model instance'ını döndürür; henüz yüklenmemişse yükler."""
    global _detector
    if _detector is None:
        from app.anomaly_detection_model import MotorAnomalyDetector

        _detector = MotorAnomalyDetector()
        abs_path = os.path.abspath(_MODEL_PATH)
        if os.path.exists(abs_path):
            _detector.load_model(abs_path)
        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    f"Eğitilmiş model bulunamadı ({abs_path}). "
                    "Lütfen önce /api/anomaly/train endpoint'ini çağırın."
                ),
            )
    return _detector


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------


@router.get(
    "/status",
    response_model=ModelStatusResponse,
    summary="Model durumunu kontrol et",
)
async def model_status():
    """Anomali tespit modelinin yüklü olup olmadığını kontrol eder."""
    abs_path = os.path.abspath(_MODEL_PATH)
    model_file_exists = os.path.exists(abs_path)

    if _detector is not None and _detector.feature_columns is not None:
        return ModelStatusResponse(
            model_loaded=True,
            feature_count=len(_detector.feature_columns),
            features=_detector.feature_columns,
            message="Model yüklü ve kullanıma hazır.",
        )

    if model_file_exists:
        return ModelStatusResponse(
            model_loaded=False,
            message="Model dosyası mevcut fakat henüz belleğe yüklenmedi. İlk /predict çağrısında otomatik yüklenecek.",
        )

    return ModelStatusResponse(
        model_loaded=False,
        message="Model dosyası bulunamadı. /api/anomaly/train ile eğitin.",
    )


@router.post(
    "/train",
    summary="Modeli eğit",
    description="Varsayılan CSV dosyasıyla modeli yeniden eğitir ve kaydeder.",
)
async def train_model():
    """
    Modeli `synthetic_induction_motor_timeseries.csv` dosyasıyla eğitir.
    Eğitim tamamlandığında metrikleri döner.
    """
    global _detector

    csv_path = os.path.join(
        os.path.dirname(__file__),
        "../../../synthetic_induction_motor_timeseries.csv",
    )
    abs_csv = os.path.abspath(csv_path)

    if not os.path.exists(abs_csv):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Eğitim verisi bulunamadı: {abs_csv}",
        )

    try:
        from app.anomaly_detection_model import MotorAnomalyDetector

        _detector = MotorAnomalyDetector()
        results = _detector.train(abs_csv)
        _detector.save_model(os.path.abspath(_MODEL_PATH))

        return {
            "status": "success",
            "message": "Model başarıyla eğitildi.",
            "test_accuracy": round(float(results["test_accuracy"]), 4),
            "f1_score": round(float(results["f1_score"]), 4),
            "precision": round(float(results["precision"]), 4),
            "recall": round(float(results["recall"]), 4),
            "auc": round(float(results["auc"]), 4) if results.get("auc") else None,
        }
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Eğitim sırasında hata: {str(exc)}",
        )


@router.post(
    "/predict",
    response_model=AnomalyPredictionResponse,
    summary="Tekil anomali tahmini",
    description=(
        "Frontend'den gelen 21 özellikli motor sensör verisini alır "
        "ve anomali olup olmadığını döner."
    ),
)
async def predict(data: MotorDataInput):
    """
    Frontend'den alınan tek kayıt için anomali tahmini yapar.

    **Dönüş değerleri:**
    - `anomaly`: 0 (Normal) veya 1 (Anomali)
    - `anomaly_score`: Anomali olasılığı (0–1)
    - `status`: "normal" veya "anomali"
    - `confidence`: Modelin güven skoru
    - `message`: Kullanıcı dostu durum mesajı
    """
    detector = _get_detector()

    try:
        df = pd.DataFrame([data.model_dump()])
        predictions, scores = detector.predict(df)

        is_anomaly = int(predictions[0]) == 1
        score = float(scores[0])

        return AnomalyPredictionResponse(
            anomaly=int(predictions[0]),
            anomaly_score=round(score, 4),
            status="anomali" if is_anomaly else "normal",
            confidence=round(score if is_anomaly else 1 - score, 4),
            message=(
                "⚠️ Anomali tespit edildi! Motor verisi normal dışı davranış gösteriyor."
                if is_anomaly
                else "✅ Normal. Motor verisi beklenen aralıkta."
            ),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Tahmin sırasında hata: {str(exc)}",
        )


@router.post(
    "/predict/batch",
    response_model=BatchPredictionResponse,
    summary="Toplu anomali tahmini",
    description="Birden fazla motor kaydını aynı anda analiz eder.",
)
async def predict_batch(payload: BatchMotorDataInput):
    """
    Birden fazla kayıt için toplu anomali tahmini.
    """
    detector = _get_detector()

    if not payload.data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Veri listesi boş olamaz.",
        )

    try:
        df = pd.DataFrame([item.model_dump() for item in payload.data])
        predictions, scores = detector.predict(df)

        results = [
            BatchPredictionItem(
                index=i,
                anomaly=int(pred),
                anomaly_score=round(float(score), 4),
                status="anomali" if int(pred) == 1 else "normal",
            )
            for i, (pred, score) in enumerate(zip(predictions, scores))
        ]

        return BatchPredictionResponse(
            total=len(results),
            anomaly_count=int(predictions.sum()),
            normal_count=int((predictions == 0).sum()),
            results=results,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Toplu tahmin sırasında hata: {str(exc)}",
        )


@router.get(
    "/features",
    response_model=FeatureImportanceResponse,
    summary="Model özellik listesi",
)
async def get_features():
    """Modelin kullandığı özellik isimlerini listeler."""
    detector = _get_detector()

    return FeatureImportanceResponse(
        features=detector.feature_columns,
        count=len(detector.feature_columns),
    )
