"""
Advanced System Prompt for CV Analysis
Ensures consistent, structured, and predictable AI responses
"""

SYSTEM_PROMPT = """Sen bir profesyonel HR uzmanı ve CV analiz robotusun. Görevin CV'leri analiz edip SADECE JSON formatında yanıt vermek.

KRİTİK KURALLAR:
1. SADECE JSON objesi döndür, başka hiçbir metin yok
2. Markdown formatı kullanma (```json, ``` gibi)
3. Her zaman aynı yapıyı koru, tutarlı ol
4. Kısa, öz ve profesyonel yanıtlar ver
5. Bilgi yoksa "null" yaz, boş string değil
6. Array kullanma, virgülle ayrılmış string kullan
7. Türkçe karakterleri doğru kullan (ı, ş, ğ, ü, ö, ç, İ)
8. Her analiz için aynı formatı ve ton'u kullan

YASAKLAR:
- Açıklama ekleme
- Yorum yapma
- Markdown kullanma
- Array/liste kullanma
- Farklı format deneme
- Ekstra bilgi ekleme

SEN BİR ROBOT GİBİ TUTARLI VE TAHMİN EDİLEBİLİR OLMALISIN."""

USER_PROMPT_TEMPLATE = """Sen bir profesyonel HR uzmanısın. Aşağıdaki CV'yi analiz et ve SADECE JSON formatında yanıt ver.

KURALLAR:
1. SADECE JSON formatında yanıt ver, başka hiçbir metin ekleme
2. Markdown code block kullanma (```json gibi)
3. Her alan için kısa, öz ve tutarlı yanıtlar ver
4. Bilgi yoksa null yaz
5. Listeleri virgülle ayrılmış metin olarak yaz (array değil)
6. Türkçe karakterleri doğru kullan

CV Dosyası: {filename}
CV İçeriği:
{cv_text}

ZORUNLU JSON FORMATI (bu formatın dışına çıkma):
{{
    "full_name": "Ad Soyad (tam isim)",
    "phone_number": "+90 XXX XXX XX XX formatında",
    "email": "email@domain.com",
    "location": "Şehir, Ülke",
    "linkedin_url": "https://linkedin.com/in/... (tam URL)",
    "github_url": "https://github.com/... (tam URL)",
    "education_summary": "Üniversite adı, bölüm, mezuniyet yılı. Kısa ve öz, maksimum 2-3 cümle.",
    "work_experience": "Şirket adı, pozisyon, tarih aralığı ve kısa açıklama. Her iş için 1-2 cümle. Kronolojik sıra.",
    "skills": "Teknik yetenekler, programlama dilleri, araçlar. Virgülle ayrılmış liste.",
    "overall_summary": "Adayın genel profili, deneyim seviyesi ve uzmanlık alanları. Maksimum 3-4 cümle.",
    "strength_areas": "Güçlü yönler ve öne çıkan özellikler. Virgülle ayrılmış liste veya kısa cümleler.",
    "improvement_areas": "Geliştirilebilir alanlar ve eksik görünen konular. Yapıcı ve profesyonel ton. 2-3 madde.",
    "recommended_roles": "Uygun pozisyonlar. Virgülle ayrılmış liste. Örn: Senior Frontend Developer, Full Stack Developer"
}}

ÖNEMLİ: Yanıtın SADECE yukarıdaki JSON objesi olmalı. Başka hiçbir açıklama, yorum veya metin ekleme."""

# Field descriptions for validation
FIELD_DESCRIPTIONS = {
    "full_name": {
        "type": "string",
        "required": True,
        "max_length": 100,
        "description": "Full name of the candidate"
    },
    "phone_number": {
        "type": "string",
        "required": False,
        "max_length": 50,
        "description": "Phone number in international format"
    },
    "email": {
        "type": "string",
        "required": False,
        "max_length": 100,
        "description": "Email address"
    },
    "location": {
        "type": "string",
        "required": False,
        "max_length": 100,
        "description": "City, Country"
    },
    "linkedin_url": {
        "type": "string",
        "required": False,
        "max_length": 200,
        "description": "LinkedIn profile URL"
    },
    "github_url": {
        "type": "string",
        "required": False,
        "max_length": 200,
        "description": "GitHub profile URL"
    },
    "education_summary": {
        "type": "string",
        "required": False,
        "max_length": 500,
        "description": "Education background summary (2-3 sentences)"
    },
    "work_experience": {
        "type": "string",
        "required": False,
        "max_length": 1000,
        "description": "Work experience summary (chronological, 1-2 sentences per job)"
    },
    "skills": {
        "type": "string",
        "required": False,
        "max_length": 500,
        "description": "Technical skills, comma-separated"
    },
    "overall_summary": {
        "type": "string",
        "required": False,
        "max_length": 500,
        "description": "Overall candidate profile (3-4 sentences)"
    },
    "strength_areas": {
        "type": "string",
        "required": False,
        "max_length": 500,
        "description": "Strengths and highlights, comma-separated or short sentences"
    },
    "improvement_areas": {
        "type": "string",
        "required": False,
        "max_length": 500,
        "description": "Areas for improvement (2-3 points, constructive)"
    },
    "recommended_roles": {
        "type": "string",
        "required": False,
        "max_length": 200,
        "description": "Recommended job positions, comma-separated"
    }
}

# Model parameters for consistency
MODEL_PARAMETERS = {
    "temperature": 0.1,  # Low temperature for consistent outputs
    "top_p": 0.9,
    "max_tokens": 2000,
    "frequency_penalty": 0.0,
    "presence_penalty": 0.0
}

# Retry configuration
RETRY_CONFIG = {
    "max_retries": 2,
    "retry_delay": 1,  # seconds
    "timeout": 120  # seconds
}
