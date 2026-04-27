# 🚀 Batch CV Analysis - Toplu CV Analiz Sistemi

## 📋 Genel Bakış

Bu sistem, OpenWebUI API kullanarak toplu CV analizini optimize eden akıllı bir batch processing algoritması içerir.

## ⚡ Özellikler

### 1. **Concurrent Request Limiting**
- Aynı anda maksimum **3 CV** analiz edilir
- Semaphore mekanizması ile request kontrolü
- OpenWebUI API'nin overload olmasını önler

### 2. **Akıllı Batch Processing**
- ThreadPoolExecutor ile paralel işleme
- Otomatik queue yönetimi
- Real-time progress tracking

### 3. **Tahmini Süre Hesaplama**
```
Tahmini Süre = (Toplam CV Sayısı / 3) * 40 saniye
```
- Her CV ortalama **40 saniye** sürer
- 3'lü batch'ler halinde işlenir
- Kullanıcıya gerçekçi süre tahmini gösterilir

### 4. **Deduplication**
- Content hash ile duplicate CV kontrolü
- Aynı CV tekrar yüklenmez
- Veritabanı optimizasyonu

## 🔧 Teknik Detaylar

### Backend (Python/FastAPI)

#### Batch Service (`batch_cv_analysis_service.py`)
```python
class BatchCVAnalysisService:
    - max_concurrent_requests: 3 (configurable)
    - avg_analysis_time: 40 seconds
    - Semaphore-based concurrency control
    - ThreadPoolExecutor for parallel processing
```

#### API Endpoints
- `POST /api/cv-analysis/batch-estimate?file_count=X` - Tahmini süre hesapla
- `POST /api/cv-analysis/batch-upload` - Toplu CV yükle

### Frontend (Next.js/React)

#### Özellikler
- ✅ Drag & drop multiple files
- ✅ File input multiple selection
- ✅ Real-time progress bar
- ✅ Estimated time display
- ✅ Batch status messages
- ✅ Success/failure summary

## 📊 Algoritma Akışı

```
1. Kullanıcı birden fazla CV seçer
   ↓
2. Frontend tahmini süreyi hesaplar
   ↓
3. Kullanıcı onaylar
   ↓
4. Backend batch processing başlatır
   ↓
5. Semaphore ile 3'lü gruplar halinde işlenir
   ↓
6. Her grup tamamlandıkça sonraki grup başlar
   ↓
7. Tüm sonuçlar toplanır ve döndürülür
```

## 🎯 Performans Örnekleri

| CV Sayısı | Batch Sayısı | Tahmini Süre |
|-----------|--------------|--------------|
| 3         | 1            | 40 saniye    |
| 6         | 2            | 1 dk 20 sn   |
| 9         | 3            | 2 dakika     |
| 15        | 5            | 3 dk 20 sn   |
| 30        | 10           | 6 dk 40 sn   |
| 50        | 17           | 11 dk 20 sn  |

## 🔐 Güvenlik

- JWT token authentication
- User-specific data isolation
- File type validation
- Content hash verification
- Maximum 50 files per batch limit

## 🛠️ Konfigürasyon

### Backend (.env)
```env
OPENWEBUI_API_URL=http://localhost:3000
OPENWEBUI_API_KEY=your_api_key
OPENWEBUI_MODEL=llama3.2
OPENWEBUI_MAX_CONCURRENT_REQUESTS=3
```

### Concurrent Request Limitini Değiştirme
```python
# backend/app/core/config.py
OPENWEBUI_MAX_CONCURRENT_REQUESTS: int = 3  # 1-10 arası önerilir
```

## 📈 Monitoring

### Backend Logs
```python
# Her CV için:
- Start time
- Processing time
- Success/failure status
- Error messages (if any)

# Batch için:
- Total CVs
- Successful count
- Failed count
- Total processing time
- Average time per CV
```

### Frontend Progress
```typescript
- File count
- Estimated time
- Current progress (%)
- Status messages
- Success/failure summary
```

## 🚨 Error Handling

### Backend
- File validation errors
- Text extraction errors
- OpenWebUI API errors
- Database errors
- Timeout handling

### Frontend
- Network errors
- Authentication errors
- File type errors
- Upload errors
- User-friendly error messages

## 💡 Kullanım

### Tek CV Yükleme
1. Dosya seç veya sürükle-bırak
2. Otomatik analiz başlar
3. Sonuç görüntülenir

### Toplu CV Yükleme
1. Birden fazla dosya seç (Ctrl+Click veya drag multiple)
2. Tahmini süreyi gör
3. "Tümünü Yükle" butonuna tıkla
4. Progress bar'ı takip et
5. Sonuçları gör

## 🔄 Gelecek Geliştirmeler

- [ ] WebSocket ile real-time progress
- [ ] Pause/Resume batch processing
- [ ] Priority queue (urgent CVs first)
- [ ] Email notification on completion
- [ ] Export batch results to Excel
- [ ] Retry failed CVs automatically
- [ ] Advanced filtering and sorting
- [ ] Batch analytics dashboard

## 📝 Notlar

- OpenWebUI API'nin rate limit'ine dikkat edin
- Concurrent request sayısını API kapasitesine göre ayarlayın
- Büyük batch'ler için timeout değerlerini artırın
- Network stability önemlidir
- Database connection pool size'ı yeterli olmalı

## 🎉 Sonuç

Bu sistem, CV analiz sürecini **dramatik şekilde hızlandırır** ve kullanıcı deneyimini optimize eder. Akıllı batch processing ve concurrent request limiting sayesinde hem performans hem de güvenilirlik sağlanır.
