# İndüksiyon Motoru Anomali Tespit Modeli

Bu proje, indüksiyon motorlarında anomali tespiti için Isolation Forest algoritması kullanan bir makine öğrenmesi modelidir.

## Özellikler

- **24 farklı sensör verisi** ile çalışır (sıcaklık, titreşim, akım, güç, vb.)
- **Isolation Forest** algoritması ile anomali tespiti
- **REST API** desteği
- Toplu ve tekil tahmin yapabilme
- Model eğitimi ve kaydetme

## Kurulum

```bash
pip install -r requirements_anomaly.txt
```

## Kullanım

### 1. Model Eğitimi (Komut Satırı)

```bash
cd backend/app
python anomaly_detection_model.py
```

Bu komut:
- CSV dosyasını okur
- Modeli eğitir
- Performans metriklerini gösterir
- Modeli `motor_anomaly_model.pkl` olarak kaydeder

### 2. API Sunucusu Başlatma

```bash
python anomaly_api.py
```

Sunucu `http://localhost:5001` adresinde çalışacaktır.

## API Endpoints

### Health Check
```bash
GET /health
```

### Model Eğitimi
```bash
POST /train
Content-Type: application/json

{
  "csv_path": "synthetic_induction_motor_timeseries.csv"
}
```

### Tekil Tahmin
```bash
POST /predict
Content-Type: application/json

{
  "ambient_temp_c": 23.6,
  "load_pct": 57.1,
  "rpm": 1479.6,
  "stator_voltage_v": 387.9,
  "stator_current_a": 44.5,
  "active_power_kw": 23.7,
  "power_factor": 0.87,
  "efficiency_est": 0.90,
  "winding_temp_c": 64.6,
  "bearing_temp_c": 47.7,
  "vibration_rms_mm_s": 1.36,
  "vibration_peak_g": 2.20,
  "cumulative_run_hours": 0.0,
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
```

Yanıt:
```json
{
  "anomaly": 0,
  "anomaly_score": 0.234,
  "status": "normal",
  "confidence": 0.558
}
```

### Toplu Tahmin
```bash
POST /predict_batch
Content-Type: application/json

{
  "data": [
    { /* motor verileri 1 */ },
    { /* motor verileri 2 */ }
  ]
}
```

### CSV Analizi
```bash
POST /analyze_csv
Content-Type: application/json

{
  "csv_path": "test_data.csv"
}
```

### Özellik Listesi
```bash
GET /feature_importance
```

## Model Detayları

### Kullanılan Özellikler (24 adet)

1. **Çevresel**: ambient_temp_c
2. **Yük**: load_pct
3. **Hız**: rpm
4. **Elektriksel**: stator_voltage_v, stator_current_a, active_power_kw, power_factor
5. **Verimlilik**: efficiency_est
6. **Sıcaklık**: winding_temp_c, bearing_temp_c
7. **Titreşim**: vibration_rms_mm_s, vibration_peak_g
8. **Zaman**: cumulative_run_hours
9. **Sağlık**: health_score
10. **Türetilmiş Özellikler**: 
    - temp_delta_c
    - bearing_winding_delta_c
    - current_per_load
    - power_per_current
    - vibration_rms_roll_mean_12
    - bearing_temp_roll_mean_12
    - current_roll_mean_12
    - vibration_rms_diff_1
    - bearing_temp_diff_1
    - current_diff_1

### Algoritma: Isolation Forest

- **Contamination**: 0.1 (veri setinin %10'u anomali olarak kabul edilir)
- **n_estimators**: 100 ağaç
- **random_state**: 42 (tekrarlanabilirlik için)

### Çıktılar

- **anomaly**: 0 (normal) veya 1 (anomali)
- **anomaly_score**: Anomali skoru (yüksek = daha anormal)
- **status**: "normal" veya "anomali"
- **confidence**: Güven skoru (0-1 arası)

## Python'dan Kullanım

```python
from anomaly_detection_model import MotorAnomalyDetector
import pandas as pd

# Model yükle
detector = MotorAnomalyDetector()
detector.load_model('motor_anomaly_model.pkl')

# Veri hazırla
data = pd.DataFrame([{
    'ambient_temp_c': 23.6,
    'load_pct': 57.1,
    # ... diğer özellikler
}])

# Tahmin yap
predictions, scores = detector.predict(data)

print(f"Anomali: {predictions[0]}")
print(f"Skor: {scores[0]}")
```

## Performans Metrikleri

Model eğitildikten sonra şu metrikler gösterilir:

- **Accuracy**: Doğruluk oranı
- **Precision**: Kesinlik
- **Recall**: Duyarlılık
- **F1-Score**: F1 skoru
- **ROC-AUC**: ROC eğrisi altında kalan alan
- **Confusion Matrix**: Karışıklık matrisi

## Notlar

- Model ilk çalıştırmada eğitilmelidir
- CSV dosyası tüm gerekli özellikleri içermelidir
- NaN değerler otomatik olarak ortalama ile doldurulur
- Model `motor_anomaly_model.pkl` dosyasına kaydedilir
