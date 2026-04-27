from sqlalchemy import Column, Integer, String, Text, DateTime, Float, JSON
from sqlalchemy.sql import func
from app.core.database import Base


class LifetimePrediction(Base):
    __tablename__ = "lifetime_predictions"

    id = Column(Integer, primary_key=True, index=True)
    motor_id = Column(String, nullable=False, index=True)
    motor_name = Column(String, nullable=False)
    motor_data = Column(JSON, nullable=False)  # Gönderilen motor verileri
    ai_prediction = Column(Text, nullable=False)  # AI'dan gelen ömür tahmini raporu
    predicted_lifetime_hours = Column(Float, nullable=True)  # Tahmini kalan ömür (saat)
    confidence_score = Column(Float, nullable=True)  # Tahmin güven skoru
    created_at = Column(DateTime(timezone=True), server_default=func.now())
