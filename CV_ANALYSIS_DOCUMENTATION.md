# CV Analysis System Documentation

## Overview

The CV Analysis System is an AI-powered solution integrated into the HR Dashboard that analyzes CV files and extracts comprehensive candidate information using OpenWebUI. The system processes PDFs, DOCX, and TXT files to generate detailed reports.

---

## Features

### 1. **CV Upload & Processing**
- **Supported Formats**: PDF, DOCX, DOC, TXT
- **Drag-and-Drop Interface**: User-friendly file upload
- **Progress Tracking**: Real-time upload progress display
- **Automatic Text Extraction**: Intelligent text parsing from various file formats

### 2. **AI-Powered Analysis**
- **Integration**: OpenWebUI API
- **Extracted Information**:
  - Full name
  - Phone number
  - Email address
  - Location
  - LinkedIn URL
  - GitHub URL
  - Education summary
  - Work experience details
  - Technical and soft skills
  - Overall candidate profile summary
  - Strength areas
  - Improvement opportunities
  - Recommended job roles

### 3. **CV Reports Page**
- **View All Analyses**: Paginated list of all CV analyses
- **Search Functionality**: Filter by name, email, or filename
- **Status Tracking**: Shows processing status (Completed, Processing, Failed)
- **Quick Details**: Contact info preview in card view
- **Detailed Modal**: Full analysis details in expandable dialog

---

## Backend Architecture

### Database Models

#### `CVAnalysis` Model (`app/models/cv_analysis.py`)
```python
class CVAnalysis(Base):
    id: int
    user_id: int
    original_filename: str
    file_path: str
    raw_text: str
    full_name: str
    phone_number: str
    email: str
    location: str
    linkedin_url: str
    github_url: str
    education_summary: str
    work_experience: str
    skills: str
    overall_summary: str
    strength_areas: str
    improvement_areas: str
    recommended_roles: str
    analysis_status: str (pending, processing, completed, failed)
    error_message: str
    created_at: datetime
    updated_at: datetime
```

### API Endpoints

#### 1. Upload CV
**POST** `/api/cv-analysis/upload`
- **Description**: Upload and analyze a CV file
- **Content-Type**: `multipart/form-data`
- **Parameters**:
  - `file` (required): CV file (PDF, DOCX, TXT)
- **Response**: `CVAnalysisResponse`
- **Status Codes**:
  - `200`: Success
  - `400`: Invalid file type or empty file
  - `500`: Processing error

**Example Request**:
```bash
curl -X POST http://localhost:8000/api/cv-analysis/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@resume.pdf"
```

#### 2. Get All Analyses
**GET** `/api/cv-analysis/analyses`
- **Description**: Retrieve paginated list of CV analyses
- **Query Parameters**:
  - `page` (optional, default=1): Page number
  - `page_size` (optional, default=10): Items per page
- **Response**: `CVAnalysisList`

**Example Request**:
```bash
curl -X GET "http://localhost:8000/api/cv-analysis/analyses?page=1&page_size=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 3. Get Single Analysis
**GET** `/api/cv-analysis/analyses/{analysis_id}`
- **Description**: Retrieve a specific CV analysis
- **Parameters**:
  - `analysis_id` (required): ID of the analysis
- **Response**: `CVAnalysisResponse`

#### 4. Delete Analysis
**DELETE** `/api/cv-analysis/analyses/{analysis_id}`
- **Description**: Delete a CV analysis and its file
- **Parameters**:
  - `analysis_id` (required): ID of the analysis
- **Response**: Success message

---

## Frontend Components

### 1. CV Analysis Page (`app/hr/cv-analysis/page.tsx`)

**Features**:
- File upload with drag-and-drop support
- Real-time progress display
- Recent analyses sidebar
- Detailed analysis display with all extracted information
- Status indicators (Completed, Processing, Failed)
- Error handling and user feedback

**Layout**:
- **Left Column**: Upload area + Recent analyses list
- **Right Column**: Detailed analysis results

**Key Functions**:
- `handleDragOver/handleDragLeave/handleDrop`: Drag-and-drop handling
- `handleFileSelect`: File input handling
- `handleFileUpload`: Upload and API communication
- `getStatusBadge`: Status badge rendering

### 2. CV Reports Page (`app/hr/cv-reports/page.tsx`)

**Features**:
- View all CV analyses in card grid
- Search by name, email, or filename
- Status filtering
- Pagination support
- Detailed modal view
- Delete functionality
- Responsive design

**Layout**:
- **Search Bar**: Global search across all analyses
- **Card Grid**: Compact preview of each analysis
- **Detail Modal**: Full analysis display

**Key Functions**:
- `fetchAnalyses`: Load analyses with pagination
- `handleDeleteAnalysis`: Delete confirmation and removal
- `formatDate`: Localized date formatting
- Search filtering with real-time results

---

## OpenWebUI Integration

### Service Configuration

**File**: `app/services/cv_analysis_service.py`

The `CVAnalysisService` class handles all AI communication:

```python
class CVAnalysisService:
    def __init__(self):
        self.api_url = settings.OPENWEBUI_API_URL
        self.api_key = settings.OPENWEBUI_API_KEY
        self.model = settings.OPENWEBUI_MODEL

    def analyze_cv(self, cv_text: str, filename: str) -> Dict[str, Any]:
        # Sends CV text to OpenWebUI
        # Returns structured JSON with extracted information
```

### Configuration Variables

Add to your `.env` file:

```env
# OpenWebUI Configuration
OPENWEBUI_API_URL=http://localhost:3000
OPENWEBUI_API_KEY=your-api-key-here
OPENWEBUI_MODEL=llama3.2
```

### Prompt Structure

The service sends a carefully crafted prompt to extract all CV information in structured JSON format:

```json
{
    "full_name": "person's full name",
    "phone_number": "phone number if found",
    "email": "email address if found",
    "location": "city/country if found",
    "linkedin_url": "LinkedIn profile URL if found",
    "github_url": "GitHub profile URL if found",
    "education_summary": "summary of educational background",
    "work_experience": "detailed work experience",
    "skills": "technical and soft skills",
    "overall_summary": "comprehensive summary",
    "strength_areas": "key strengths",
    "improvement_areas": "areas for improvement",
    "recommended_roles": "suitable job roles"
}
```

---

## Setup Instructions

### 1. Backend Setup

#### Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

#### Required New Dependencies
The following were added to `requirements.txt`:
- `PyPDF2==3.0.1` - PDF text extraction
- `python-docx==1.1.0` - DOCX text extraction

#### Run Migrations
```bash
alembic upgrade head
```

#### Start Backend Server
```bash
python run.py
# Server runs on http://localhost:8000
```

### 2. Frontend Setup

No additional dependencies required. The frontend uses existing Shadcn/UI components.

#### Run Frontend Dev Server
```bash
npm run dev
# Frontend runs on http://localhost:3000
```

### 3. OpenWebUI Setup

Ensure OpenWebUI is running:
```bash
# If using Docker
docker run -p 3000:8080 ghcr.io/open-webui/open-webui:latest

# Or access existing instance at configured URL
```

### 4. Database Migration

Create the new table:
```bash
# From backend directory
alembic revision --autogenerate -m "Add CV Analysis models"
alembic upgrade head
```

Or manually create the table:
```sql
CREATE TABLE cv_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL FOREIGN KEY REFERENCES users(id),
    original_filename VARCHAR NOT NULL,
    file_path VARCHAR NOT NULL,
    raw_text TEXT,
    full_name VARCHAR,
    phone_number VARCHAR,
    email VARCHAR,
    location VARCHAR,
    linkedin_url VARCHAR,
    github_url VARCHAR,
    education_summary TEXT,
    work_experience TEXT,
    skills TEXT,
    overall_summary TEXT,
    strength_areas TEXT,
    improvement_areas TEXT,
    recommended_roles TEXT,
    analysis_status VARCHAR DEFAULT 'pending',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Usage Workflow

### For HR Users

1. **Navigate to CV Analysis**
   - Click "CV Analizi" in the HR Dashboard sidebar

2. **Upload CV**
   - Drag and drop a CV file OR click to select
   - Supported formats: PDF, DOCX, TXT

3. **View Results**
   - Wait for AI analysis to complete
   - Review extracted information in the right panel
   - All details automatically populated

4. **View Reports**
   - Click "CV Raporları" to see all analyses
   - Search for specific candidates
   - View details in expandable modal
   - Delete old analyses as needed

### For Developers

#### Adding New Extraction Fields

1. **Update Database Model** (`app/models/cv_analysis.py`):
```python
new_field = Column(String, nullable=True)
```

2. **Update Schema** (`app/schemas/cv_analysis.py`):
```python
new_field: Optional[str] = None
```

3. **Update Prompt** (`app/services/cv_analysis_service.py`):
```python
"new_field": "description of what to extract"
```

4. **Update Frontend Display** (`app/hr/cv-analysis/page.tsx` and `app/hr/cv-reports/page.tsx`):
```tsx
{selectedAnalysis.new_field && (
    <div>
        <h3>New Field</h3>
        <p>{selectedAnalysis.new_field}</p>
    </div>
)}
```

---

## Error Handling

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "File type not supported" | Invalid file format | Use PDF, DOCX, or TXT |
| "CV file is empty" | Empty or unreadable file | Check file integrity |
| "OpenWebUI API request failed" | API unreachable | Verify OpenWebUI is running |
| "Failed to parse AI response" | Invalid JSON from AI | Check model configuration |
| "CV analysis failed" | Processing error | Check server logs |

### Error Response Example

```json
{
    "detail": "File type not supported. Supported types: .pdf, .docx, .doc, .txt"
}
```

---

## Performance Considerations

1. **File Upload**: Limited to supported formats, typical processing time 2-5 seconds
2. **AI Analysis**: Depends on model and CV length, typically 3-10 seconds
3. **Database**: Indexed on `user_id` and `created_at` for efficient queries
4. **Pagination**: 20 items per page by default, configurable

---

## Security

1. **Authentication**: All endpoints require JWT token
2. **User Isolation**: Users can only access their own analyses
3. **File Storage**: Files stored securely in `uploads/cv_files` directory
4. **Data Validation**: Input validation on all endpoints
5. **Error Messages**: Generic error messages to prevent information leakage

---

## Testing

### Manual Testing Checklist

- [ ] Upload PDF CV
- [ ] Upload DOCX CV
- [ ] Upload TXT CV
- [ ] Drag and drop file
- [ ] View analysis results
- [ ] Search for analysis
- [ ] Delete analysis
- [ ] Verify pagination
- [ ] Test with invalid file type
- [ ] Test with empty file

### API Testing

```bash
# Test upload
curl -X POST http://localhost:8000/api/cv-analysis/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@test.pdf"

# Test get all
curl -X GET "http://localhost:8000/api/cv-analysis/analyses" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test get single
curl -X GET "http://localhost:8000/api/cv-analysis/analyses/1" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test delete
curl -X DELETE "http://localhost:8000/api/cv-analysis/analyses/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## File Structure

```
cortex/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   └── cv_analysis.py (NEW)
│   │   ├── schemas/
│   │   │   └── cv_analysis.py (NEW)
│   │   ├── services/
│   │   │   └── cv_analysis_service.py (NEW)
│   │   └── api/endpoints/
│   │       └── cv_analysis.py (NEW)
│   ├── uploads/
│   │   └── cv_files/ (Created on first upload)
│   └── requirements.txt (UPDATED)
│
└── app/
    └── hr/
        ├── cv-analysis/
        │   └── page.tsx (NEW)
        └── cv-reports/
            └── page.tsx (NEW)
```

---

## Future Enhancements

1. **Batch Processing**: Upload multiple CVs at once
2. **Custom Analysis**: User-defined extraction rules
3. **Comparison**: Compare multiple CVs side-by-side
4. **Export**: Export analyses as PDF or Excel
5. **Scoring**: Automatic candidate scoring
6. **Integration**: Job description matching
7. **Templates**: Custom report templates
8. **Analytics**: Analysis statistics and trends

---

## Support

For issues or questions:
1. Check the backend logs: `python run.py`
2. Verify OpenWebUI configuration
3. Check database migrations
4. Review API responses in browser developer tools

---

Last Updated: 2026-04-21
Version: 1.0.0