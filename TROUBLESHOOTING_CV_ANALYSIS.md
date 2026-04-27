# CV Analizi Sorun Giderme

## 405 Method Not Allowed Hatası Çözümü

### Sorun
`OpenWebUI API request failed: 405 Client Error: Method Not Allowed`

### Çözümler

#### 1. Backend'i Yeniden Başlatın
```bash
# Backend'i durdurun (Ctrl+C)
# Sonra tekrar başlatın:
cd backend
python run.py
```

#### 2. OpenWebUI'nin Çalıştığından Emin Olun
```bash
# OpenWebUI'yi başlatın
docker run -p 3000:8080 -d ghcr.io/open-webui/open-webui:main

# Veya kuruluysa:
open-webui serve
```

#### 3. Alternatif: Ollama API'sini Kullanın

Eğer Ollama kullanıyorsanız, `backend/.env` dosyasını güncelleyin:

```env
# OpenWebUI yerine Ollama
OPENWEBUI_API_URL=http://localhost:11434
OPENWEBUI_MODEL=llama3.2
OPENWEBUI_API_KEY=
```

#### 4. OpenWebUI API'sini Test Edin
```bash
# OpenWebUI'nin çalışıp çalışmadığını test edin
curl http://localhost:3000/health

# veya
curl http://localhost:3000/v1/models
```

#### 5. Model İsmini Kontrol Edin

OpenWebUI'de mevcut modelleri kontrol edin:
```bash
# OpenWebUI arayüzüne gidin
# Settings -> Models -> Mevcut modelleri görün
# Model ismini .env dosyasına güncelleyin
```

Sık kullanılan model isimleri:
- `llama3.2`
- `llama3.2:3b` (daha küçük model)
- `mistral`
- `gemma2`
- `qwen2.5`

#### 6. Backend Config Yedekleme Planı

Eğer hala sorun yaşarsanız, basit bir mock analiz ekleyebiliriz:

`backend/app/services/cv_analysis_service.py`:
```python
def analyze_cv(self, cv_text: str, filename: str) -> Dict[str, Any]:
    # Basit fallback analiz
    return {
        "full_name": "Mock Candidate",
        "phone_number": "+90 555 123 4567",
        "email": "candidate@example.com",
        "location": "İstanbul, Türkiye",
        "linkedin_url": None,
        "github_url": None,
        "education_summary": "Mock education data",
        "work_experience": "Mock work experience",
        "skills": "Mock skills",
        "overall_summary": "This is a mock analysis for testing purposes.",
        "strength_areas": "Technical skills",
        "improvement_areas": "Could add more certifications",
        "recommended_roles": "Software Developer, Data Analyst"
    }
```

## Hızlı Test İçin

Backend'i restart ettikten sonra tarayıcı konsolunu açın ve tekrar CV yüklemeyi deneyin.

## İletişim

Sorun devam ederse backend loglarını kontrol edin:
```bash
cd backend
python run.py

# Hata mesajlarını konsolda göreceksiniz
```