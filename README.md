<div align="center">

# 🧠 CORTEX

### AI-Powered Multi-Domain Analytics Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python)](https://www.python.org/)

**Yapay zeka destekli endüstriyel, insan kaynakları ve sosyal medya analiz platformu**

[Özellikler](#-özellikler) • [Kurulum](#-kurulum) • [Kullanım](#-kullanım) • [API Dokümantasyonu](#-api-dokümantasyonu) • [Mimari](#-mimari)

</div>

---

## 📋 İçindekiler

- [Genel Bakış](#-genel-bakış)
- [Özellikler](#-özellikler)
- [Teknoloji Yığını](#-teknoloji-yığını)
- [Kurulum](#-kurulum)
- [Kullanım](#-kullanım)
- [Proje Yapısı](#-proje-yapısı)
- [API Dokümantasyonu](#-api-dokümantasyonu)
- [Modüller](#-modüller)
- [Mimari](#-mimari)
- [Katkıda Bulunma](#-katkıda-bulunma)

---

## 🎯 Genel Bakış

**CORTEX**, üç farklı iş alanında yapay zeka destekli analiz ve karar destek sistemi sunan kapsamlı bir platformdur:

- **🏭 Industrial AI** - Endüstriyel makine anomali tespiti, ömür tahmini ve SCADA veri analizi
- **👥 HR AI** - CV analizi, iş eşleştirme ve AI destekli mülakat sistemi
- **📱 Social Ad AI** - Sosyal medya reklamları için rakip analizi ve kampanya optimizasyonu

Platform, modern web teknolojileri ve makine öğrenimi modelleri kullanarak gerçek zamanlı analiz ve öngörü sağlar.

---

## ✨ Özellikler

### 🏭 Industrial AI

<table>
<tr>
<td width="50%">

#### Anomali Tespiti
- ⚡ Gerçek zamanlı motor sensör verisi analizi
- 🎯 21 farklı sensör parametresi izleme
- 📊 Makine öğrenimi tabanlı anomali skoru
- 🔔 Otomatik uyarı sistemi
- 📈 Toplu veri analizi desteği

</td>
<td width="50%">

#### Ömür Tahmini
- 🔮 Makine kalan ömür tahmini (RUL)
- 📉 Performans degradasyon analizi
- 🛠️ Bakım planlama önerileri
- 📊 Geçmiş veri trend analizi
- 🎯 Güven aralığı hesaplaması

</td>
</tr>
<tr>
<td width="50%">

#### SCADA Entegrasyonu
- 🔗 Gerçek zamanlı veri akışı
- 📡 Çoklu makine izleme
- 🗄️ Veri arşivleme ve raporlama
- 🚨 Acil durum yönetimi
- 📱 Mobil bildirim desteği

</td>
<td width="50%">

#### AI Tanı Asistanı
- 🤖 Yapay zeka destekli arıza teşhisi
- 💬 Doğal dil işleme ile sorgulama
- 📋 Detaylı tanı raporları
- 🔍 Kök neden analizi
- 💡 Çözüm önerileri

</td>
</tr>
</table>

### 👥 HR AI

<table>
<tr>
<td width="50%">

#### CV Analizi
- 📄 PDF, DOCX, TXT format desteği
- 🤖 AI destekli içerik çıkarımı
- 📊 Yetenek ve deneyim analizi
- 🎯 Güçlü/zayıf yön tespiti
- 💼 Pozisyon önerileri
- 📦 Toplu CV yükleme (batch)

</td>
<td width="50%">

#### İş Eşleştirme
- 🎯 Akıllı aday-pozisyon eşleştirme
- 📈 Uyumluluk skoru hesaplama
- 🔍 Gelişmiş filtreleme
- 📊 Karşılaştırmalı analiz
- 📥 CSV export desteği
- 🏆 Sıralama ve önceliklendirme

</td>
</tr>
<tr>
<td colspan="2">

#### AI Mülakat Sistemi
- 🎤 Yapay zeka destekli mülakat soruları
- 💬 Gerçek zamanlı yanıt değerlendirme
- 📝 Otomatik not tutma
- 📊 Performans skorlama
- 📋 Detaylı mülakat raporları
- 🎯 Pozisyona özel soru setleri

</td>
</tr>
</table>

### 📱 Social Ad AI

<table>
<tr>
<td width="50%">

#### Rakip Analizi
- 🔍 Instagram hesap analizi
- 📊 Takipçi ve engagement metrikleri
- 🎯 İçerik stratejisi analizi
- 📈 Büyüme trendi tahmini
- 💡 Farklılaşma önerileri

</td>
<td width="50%">

#### Kampanya Optimizasyonu
- 🎨 Reklam içerik önerileri
- 🎯 Hedef kitle analizi
- 💰 Bütçe dağılım önerileri
- 📊 Performans tahmini
- 🚀 A/B test önerileri

</td>
</tr>
</table>

---

## 🛠️ Teknoloji Yığını

### Frontend

```
Next.js 16.1.1 (App Router)    │  Modern React framework
TypeScript 5.9.3                │  Type-safe development
Tailwind CSS 4.1.18             │  Utility-first CSS
Radix UI                        │  Accessible component primitives
Framer Motion                   │  Animation library
Recharts                        │  Data visualization
TanStack Table                  │  Advanced table management
Tabler Icons                    │  Icon library
```

### Backend

```
FastAPI                         │  High-performance Python API
SQLAlchemy                      │  ORM for database operations
Pydantic                        │  Data validation
Pandas & NumPy                  │  Data processing
Scikit-learn                    │  Machine learning
JWT Authentication              │  Secure token-based auth
CORS Middleware                 │  Cross-origin support
```

### AI & ML

```
OpenWebUI Integration           │  LLM API integration
Custom ML Models                │  Anomaly detection models
Natural Language Processing     │  CV and text analysis
Time Series Analysis            │  Predictive maintenance
```

### Database

```
PostgreSQL                      │  Primary database
SQLAlchemy ORM                  │  Database abstraction
```

---

## 🚀 Kurulum

### Gereksinimler

- **Node.js** 18.x veya üzeri
- **Python** 3.9 veya üzeri
- **PostgreSQL** 14.x veya üzeri
- **OpenWebUI** (AI servisleri için)

### 1. Repository'yi Klonlayın

```bash
git clone https://github.com/yourusername/cortex.git
cd cortex
```

### 2. Frontend Kurulumu

```bash
# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev

# Üretim build'i
npm run build
npm start
```

Frontend varsayılan olarak `http://localhost:3002` adresinde çalışır.

### 3. Backend Kurulumu

```bash
cd backend

# Virtual environment oluşturun
python -m venv venv

# Virtual environment'ı aktifleştirin
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Bağımlılıkları yükleyin
pip install -r requirements.txt

# Sunucuyu başlatın
uvicorn app.main:app --reload --port 8000
```

Backend varsayılan olarak `http://localhost:8000` adresinde çalışır.

### 4. Ortam Değişkenlerini Ayarlayın

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/cortex

# JWT
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# OpenWebUI
OPENWEBUI_API_URL=http://localhost:8080
OPENWEBUI_API_KEY=your-api-key
OPENWEBUI_MODEL=llama3.2:latest

# CORS
CORS_ORIGINS=["http://localhost:3002"]

# App
APP_NAME=Cortex Backend API
DEBUG=True
```

### 5. Veritabanını Başlatın

```bash
# PostgreSQL'de veritabanı oluşturun
createdb cortex

# Tabloları oluşturun (FastAPI otomatik oluşturur)
# İlk çalıştırmada tablolar otomatik oluşturulacaktır
```

### 6. ML Modelini Eğitin (Opsiyonel)

```bash
# Anomali tespit modelini eğitin
curl -X POST http://localhost:8000/api/anomaly/train
```

---

## 💻 Kullanım

### Uygulamayı Başlatma

1. **Frontend ve Backend'i başlatın**
   ```bash
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - Backend
   cd backend
   uvicorn app.main:app --reload
   ```

2. **Tarayıcıda açın**: `http://localhost:3002`

3. **Giriş yapın** veya yeni hesap oluşturun

4. **Uygulama seçin**: Industrial AI, HR AI veya Social Ad AI

### Hızlı Başlangıç Örnekleri

#### Industrial AI - Anomali Tespiti

```bash
curl -X POST http://localhost:8000/api/anomaly/predict \
  -H "Content-Type: application/json" \
  -d '{
    "stator_current": 45.2,
    "rotor_speed": 1450,
    "stator_temperature": 75.3,
    "rotor_temperature": 68.5,
    ...
  }'
```

#### HR AI - CV Analizi

```bash
curl -X POST http://localhost:8000/api/cv-analysis/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@cv.pdf"
```

#### Social Ad AI - Rakip Analizi

```bash
curl -X POST http://localhost:8000/api/social-ad/competitor-analysis \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_description": "El yapımı doğal sabunlar",
    "business_category": "Kozmetik",
    "instagram_followers": "5K-10K",
    "ad_budget": "5000-10000 TL"
  }'
```

---

## 📁 Proje Yapısı

```
cortex/
├── 📱 app/                          # Next.js App Router
│   ├── api/                         # API route handlers
│   │   ├── auth/                    # Authentication endpoints
│   │   ├── cv-analysis/             # CV analysis endpoints
│   │   └── social-ad/               # Social ad endpoints
│   ├── hr/                          # HR AI pages
│   │   ├── cv-analysis/             # CV analysis interface
│   │   ├── job-matching/            # Job matching interface
│   │   ├── ai-interview/            # AI interview interface
│   │   └── dashboard/               # HR dashboard
│   ├── industrial/                  # Industrial AI pages
│   │   ├── dashboard/               # Main dashboard
│   │   ├── anomaly/                 # Anomaly detection
│   │   ├── rulpredict/              # RUL prediction
│   │   ├── motor/[id]/              # Motor details
│   │   ├── reports/                 # Reports
│   │   ├── emergency/               # Emergency management
│   │   └── ai-assistant/            # AI diagnosis assistant
│   ├── social-ad/                   # Social Ad AI pages
│   │   ├── dashboard/               # Social ad dashboard
│   │   ├── competitor-analysis/     # Competitor analysis
│   │   ├── campaign-builder/        # Campaign builder
│   │   ├── ad-testing/              # A/B testing
│   │   └── ad-library/              # Ad library
│   ├── select-app/                  # App selection page
│   ├── login/                       # Login page
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Home page (redirects)
│   └── globals.css                  # Global styles
│
├── 🎨 components/                   # React components
│   ├── ui/                          # Radix UI components
│   ├── dashboard-shell.tsx          # Dashboard layout
│   ├── site-header.tsx              # Header component
│   ├── hr-sidebar.tsx               # HR sidebar
│   ├── app-sidebar.tsx              # Industrial sidebar
│   └── social-ad-dashboard.tsx      # Social ad components
│
├── 🔧 lib/                          # Utility functions
│   └── utils.ts                     # Helper functions
│
├── 🎣 hooks/                        # Custom React hooks
│
├── 🐍 backend/                      # FastAPI Backend
│   └── app/
│       ├── api/                     # API endpoints
│       │   ├── endpoints/           # Route handlers
│       │   │   ├── auth.py          # Authentication
│       │   │   ├── anomaly.py       # Anomaly detection
│       │   │   ├── cv_analysis.py   # CV analysis
│       │   │   ├── job_matching.py  # Job matching
│       │   │   ├── ai_interview.py  # AI interview
│       │   │   ├── reports.py       # Reports
│       │   │   └── emergency.py     # Emergency calls
│       │   ├── dependencies/        # Shared dependencies
│       │   └── competitor_analysis.py
│       ├── core/                    # Core functionality
│       │   ├── config.py            # Configuration
│       │   ├── database.py          # Database setup
│       │   └── security.py          # Security utilities
│       ├── models/                  # SQLAlchemy models
│       │   ├── user.py              # User model
│       │   ├── cv_analysis.py       # CV analysis model
│       │   ├── emergency_call.py    # Emergency model
│       │   ├── report.py            # Report model
│       │   └── competitor_analysis.py
│       ├── schemas/                 # Pydantic schemas
│       │   ├── user.py              # User schemas
│       │   ├── anomaly.py           # Anomaly schemas
│       │   ├── cv_analysis.py       # CV schemas
│       │   └── job_matching.py      # Job matching schemas
│       ├── services/                # Business logic
│       │   ├── cv_analysis_service.py
│       │   ├── batch_cv_analysis_service.py
│       │   ├── job_matching_service.py
│       │   ├── ai_interview_service.py
│       │   ├── competitor_analysis_service.py
│       │   └── cv_analysis_prompts.py
│       ├── anomaly_detection_model.py  # ML model
│       ├── motor_anomaly_model.pkl     # Trained model
│       └── main.py                     # FastAPI app
│
├── 📝 Documentation
│   ├── CV_ANALYSIS_DOCUMENTATION.md
│   ├── BATCH_CV_ANALYSIS_README.md
│   ├── SYSTEM_PROMPT_DOCUMENTATION.md
│   └── TROUBLESHOOTING_CV_ANALYSIS.md
│
├── ⚙️ Configuration
│   ├── package.json                 # Node dependencies
│   ├── tsconfig.json                # TypeScript config
│   ├── tailwind.config.ts           # Tailwind config
│   ├── next.config.js               # Next.js config
│   └── .env.local                   # Environment variables
│
└── 📄 README.md                     # This file
```

---

## 📚 API Dokümantasyonu

### Base URL

```
Development: http://localhost:8000
Production: https://your-domain.com
```

### Authentication

Tüm korumalı endpoint'ler JWT token gerektirir:

```bash
Authorization: Bearer <your_jwt_token>
```

### Endpoint Kategorileri

#### 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/login` | Kullanıcı girişi |
| POST | `/api/auth/register` | Yeni kullanıcı kaydı |
| GET | `/api/auth/me` | Mevcut kullanıcı bilgisi |

#### 🏭 Anomaly Detection (`/api/anomaly`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/anomaly/status` | Model durumu |
| POST | `/api/anomaly/train` | Model eğitimi |
| POST | `/api/anomaly/predict` | Tekil tahmin |
| POST | `/api/anomaly/predict/batch` | Toplu tahmin |
| GET | `/api/anomaly/features` | Model özellikleri |

#### 📄 CV Analysis (`/api/cv-analysis`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/cv-analysis/upload` | CV yükleme |
| POST | `/api/cv-analysis/batch-upload` | Toplu CV yükleme |
| POST | `/api/cv-analysis/batch-estimate` | Süre tahmini |
| GET | `/api/cv-analysis/analyses` | Analiz listesi |
| GET | `/api/cv-analysis/analyses/{id}` | Analiz detayı |
| DELETE | `/api/cv-analysis/analyses/{id}` | Analiz silme |
| GET | `/api/cv-analysis/export-csv` | CSV export |

#### 💼 Job Matching (`/api/job-matching`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/job-matching/match` | İş eşleştirme |
| GET | `/api/job-matching/match/export-csv` | Sonuç export |

#### 🎤 AI Interview (`/api/ai-interview`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/ai-interview/start` | Mülakat başlat |
| POST | `/api/ai-interview/answer` | Cevap gönder |
| GET | `/api/ai-interview/{id}` | Mülakat detayı |

#### 📱 Social Ad (`/api/social-ad`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/social-ad/competitor-analysis` | Rakip analizi |
| GET | `/api/social-ad/competitor-analysis/{id}` | Analiz detayı |

#### 🚨 Emergency (`/api/emergency`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/emergency/calls` | Acil durum kaydı |
| GET | `/api/emergency/calls` | Acil durum listesi |
| PUT | `/api/emergency/calls/{id}` | Durum güncelleme |

#### 📊 Reports (`/api/reports`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/reports` | Rapor oluştur |
| GET | `/api/reports` | Rapor listesi |
| GET | `/api/reports/{id}` | Rapor detayı |

### Swagger Dokümantasyonu

FastAPI otomatik API dokümantasyonu sağlar:

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

---

## 🧩 Modüller

### Industrial AI Modülü

**Amaç**: Endüstriyel makinelerin izlenmesi, anomali tespiti ve öngörücü bakım

**Temel Bileşenler**:
- Anomali Tespit Motoru (Isolation Forest)
- RUL (Remaining Useful Life) Tahmin Modeli
- SCADA Veri Entegrasyonu
- Gerçek Zamanlı Dashboard
- Acil Durum Yönetimi
- AI Tanı Asistanı

**Kullanım Senaryoları**:
- Motor arızalarının erken tespiti
- Bakım planlaması optimizasyonu
- Üretim verimliliği artırma
- Duruş sürelerini minimize etme

### HR AI Modülü

**Amaç**: İnsan kaynakları süreçlerinin otomasyonu ve optimizasyonu

**Temel Bileşenler**:
- CV Parsing ve Analiz Motoru
- Akıllı İş Eşleştirme Algoritması
- AI Destekli Mülakat Sistemi
- Aday Değerlendirme Skorlama
- Toplu CV İşleme

**Kullanım Senaryoları**:
- Hızlı CV tarama ve değerlendirme
- Pozisyon-aday uyum analizi
- Otomatik ön eleme
- Mülakat süreç optimizasyonu

### Social Ad AI Modülü

**Amaç**: Sosyal medya reklamlarının optimizasyonu ve rakip analizi

**Temel Bileşenler**:
- Instagram Rakip Analiz Motoru
- Kampanya Optimizasyon Önerileri
- İçerik Stratejisi Analizi
- Hedef Kitle Segmentasyonu
- Bütçe Optimizasyonu

**Kullanım Senaryoları**:
- Rakip stratejilerini anlama
- Reklam performansını artırma
- Hedef kitle optimizasyonu
- ROI maksimizasyonu

---

## 🏗️ Mimari

### Sistem Mimarisi

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend Layer                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Industrial UI│  │    HR UI     │  │  Social Ad UI│      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                    ┌───────▼────────┐                        │
│                    │  Next.js App   │                        │
│                    │   (SSR/CSR)    │                        │
│                    └───────┬────────┘                        │
└────────────────────────────┼──────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API Gateway   │
                    │  (Next.js API)  │
                    └────────┬────────┘
                             │
┌────────────────────────────┼──────────────────────────────────┐
│                    Backend Layer                              │
│                    ┌────────▼────────┐                        │
│                    │   FastAPI App   │                        │
│                    └────────┬────────┘                        │
│                             │                                 │
│         ┌───────────────────┼───────────────────┐            │
│         │                   │                   │            │
│  ┌──────▼──────┐   ┌────────▼────────┐  ┌──────▼──────┐    │
│  │   Auth      │   │   Business      │  │   AI/ML     │    │
│  │   Service   │   │   Logic         │  │   Services  │    │
│  └─────────────┘   └────────┬────────┘  └──────┬──────┘    │
│                              │                   │            │
└──────────────────────────────┼───────────────────┼────────────┘
                               │                   │
                    ┌──────────▼──────┐   ┌────────▼────────┐
                    │   PostgreSQL    │   │   OpenWebUI     │
                    │    Database     │   │   (LLM API)     │
                    └─────────────────┘   └─────────────────┘
```

### Veri Akışı

```
User Action → Frontend Component → API Route → Backend Endpoint
    ↓
Backend Service → Database/ML Model → Response
    ↓
Frontend Update → UI Render
```

### Güvenlik Katmanları

1. **Authentication**: JWT token-based
2. **Authorization**: Role-based access control
3. **Data Validation**: Pydantic schemas
4. **CORS**: Configured middleware
5. **SQL Injection**: SQLAlchemy ORM protection
6. **XSS**: React automatic escaping

---

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen şu adımları izleyin:

1. **Fork** edin
2. **Feature branch** oluşturun (`git checkout -b feature/amazing-feature`)
3. **Commit** edin (`git commit -m 'Add amazing feature'`)
4. **Push** edin (`git push origin feature/amazing-feature`)
5. **Pull Request** açın

### Geliştirme Kuralları

- TypeScript strict mode kullanın
- ESLint kurallarına uyun
- Anlamlı commit mesajları yazın
- Test yazın (mümkünse)
- Dokümantasyonu güncelleyin

---

## 📄 Lisans

Bu proje özel bir projedir. Tüm hakları saklıdır.

---

## 👥 Ekip

**Powered by Lettore**

---

## 📞 İletişim

Sorularınız için:
- 📧 Email: support@lettore.com
- 🌐 Website: https://lettore.com

---

## 🙏 Teşekkürler

Bu projeyi mümkün kılan açık kaynak topluluğuna teşekkürler:

- [Next.js](https://nextjs.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Scikit-learn](https://scikit-learn.org/)

---

<div align="center">

**⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!**

Made with ❤️ by Lettore Team

</div>
