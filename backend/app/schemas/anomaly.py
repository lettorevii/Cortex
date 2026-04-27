from pydantic import BaseModel, Field
from typing import Optional, List


class MotorDataInput(BaseModel):
    """Frontend'den gelen motor sensör verisi"""
    load_pct: float = Field(..., description="Yük yüzdesi (%)", example=57.1)
    rpm: float = Field(..., description="Devir sayısı (RPM)", example=1479.6)
    stator_current_a: float = Field(..., description="Stator akımı (A)", example=44.5)
    active_power_kw: float = Field(..., description="Aktif güç (kW)", example=23.7)
    power_factor: float = Field(..., description="Güç faktörü", example=0.87)
    efficiency_est: float = Field(..., description="Tahmini verimlilik (0-1)", example=0.90)
    winding_temp_c: float = Field(..., description="Sargı sıcaklığı (°C)", example=64.6)
    bearing_temp_c: float = Field(..., description="Yatak sıcaklığı (°C)", example=47.7)
    vibration_rms_mm_s: float = Field(..., description="Titreşim RMS (mm/s)", example=1.36)
    vibration_peak_g: float = Field(..., description="Titreşim tepe değeri (g)", example=2.20)
    health_score: float = Field(..., description="Sağlık skoru (0-100)", example=100.0)
    temp_delta_c: float = Field(..., description="Sıcaklık farkı (°C)", example=40.9)
    bearing_winding_delta_c: float = Field(..., description="Yatak-Sargı sıcaklık farkı (°C)", example=16.8)
    current_per_load: float = Field(..., description="Yük başına akım", example=77.9)
    power_per_current: float = Field(..., description="Akım başına güç", example=0.53)
    vibration_rms_roll_mean_12: float = Field(..., description="Titreşim RMS hareketli ortalama (12)", example=1.36)
    bearing_temp_roll_mean_12: float = Field(..., description="Yatak sıcaklığı hareketli ortalama (12)", example=47.7)
    current_roll_mean_12: float = Field(..., description="Akım hareketli ortalama (12)", example=44.5)
    vibration_rms_diff_1: float = Field(..., description="Titreşim RMS farkı (1 adım)", example=0.0)
    bearing_temp_diff_1: float = Field(..., description="Yatak sıcaklığı farkı (1 adım)", example=0.0)
    current_diff_1: float = Field(..., description="Akım farkı (1 adım)", example=0.0)

    class Config:
        json_schema_extra = {
            "example": {
                "load_pct": 57.1,
                "rpm": 1479.6,
                "stator_current_a": 44.5,
                "active_power_kw": 23.7,
                "power_factor": 0.87,
                "efficiency_est": 0.90,
                "winding_temp_c": 64.6,
                "bearing_temp_c": 47.7,
                "vibration_rms_mm_s": 1.36,
                "vibration_peak_g": 2.20,
                "health_score": 100.0,
                "temp_delta_c": 40.9,
                "bearing_winding_delta_c": 16.8,
                "current_per_load": 77.9,
                "power_per_current": 0.53,
                "vibration_rms_roll_mean_12": 1.36,
                "bearing_temp_roll_mean_12": 47.7,
                "current_roll_mean_12": 44.5,
                "vibration_rms_diff_1": 0.0,
                "bearing_temp_diff_1": 0.0,
                "current_diff_1": 0.0
            }
        }


class AnomalyPredictionResponse(BaseModel):
    """Tekil tahmin yanıtı"""
    anomaly: int = Field(..., description="0 = Normal, 1 = Anomali")
    anomaly_score: float = Field(..., description="Anomali olasılık skoru (0-1)")
    status: str = Field(..., description="'normal' veya 'anomali'")
    confidence: float = Field(..., description="Güven skoru (0-1)")
    message: str = Field(..., description="Kullanıcı dostu mesaj")


class BatchMotorDataInput(BaseModel):
    """Toplu tahmin için veri listesi"""
    data: List[MotorDataInput] = Field(..., description="Motor veri listesi")


class BatchPredictionItem(BaseModel):
    """Toplu tahmin sonuç öğesi"""
    index: int
    anomaly: int
    anomaly_score: float
    status: str


class BatchPredictionResponse(BaseModel):
    """Toplu tahmin yanıtı"""
    total: int
    anomaly_count: int
    normal_count: int
    results: List[BatchPredictionItem]


class ModelStatusResponse(BaseModel):
    """Model durum yanıtı"""
    model_loaded: bool
    feature_count: Optional[int] = None
    features: Optional[List[str]] = None
    message: str


class FeatureImportanceResponse(BaseModel):
    """Özellik listesi yanıtı"""
    features: List[str]
    count: int
