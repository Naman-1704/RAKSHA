# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI-powered NGO resource allocation system that matches humanitarian needs with volunteers and resources.

**Tech Stack:**
- Backend: FastAPI (Python 3.8+)
- Database: Firebase Firestore
- Frontend: HTML/CSS/JavaScript (vanilla)
- Maps: Google Maps API
- AI: Keyword-based classification + urgency scoring

## Commands

### Backend
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Seed sample data (POST to /seed after server starts)
curl -X POST http://localhost:8000/seed

# Run single test / manual testing
curl http://localhost:8000/health
curl http://localhost:8000/issues/list
```

### Frontend
```bash
cd frontend

# Serve static files
python -m http.server 8080
```

### Full Stack (Backend + Frontend)
```bash
# Terminal 1 - Backend
cd backend && uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend && python -m http.server 8080
```

### API Endpoints
- Swagger UI: http://localhost:8000/docs
- Health check: GET http://localhost:8000/health
- Frontend: http://localhost:8080

## Architecture

### Data Flow

1. **Issue Submission**: Form/CSV upload → `/upload/form` or `/upload/csv` → `process_issue()` (AI classification) → Firestore
2. **AI Classification**: Text + people_count → `classify_issue()` (keyword matching) + `calculate_urgency()` → category, urgency (0-1), priority
3. **Volunteer Matching**: Issue + volunteers → `match_volunteers_to_issue()` (60% skill + 40% distance) → ranked matches
4. **Task Assignment**: Assign volunteer → updates issue status + volunteer status + creates task record

### Backend Structure

**Layered Architecture:**
```
Routes (routes/) → Services (services/) → Database (database/)
                      ↓
                 Models (models/schema.py)
```

- **Routes**: FastAPI routers with `prefix` pattern (`/upload`, `/ai`, `/volunteer`, `/issues`)
- **Services**: Pure business logic (no FastAPI dependencies)
- **Database**: Singleton `FirebaseDB` class in `database/firebase.py`
- **Models**: Pydantic models for request/response validation

```
backend/
├── main.py              # FastAPI app, CORS, route registration
├── routes/              # API endpoint handlers
│   ├── upload.py        # POST /upload/form, /upload/csv
│   ├── ai.py            # POST /ai/classify, GET /ai/stats
│   ├── volunteer.py     # Volunteer registration, matching, assignment
│   └── issues.py        # Issue retrieval, filters, map markers
├── services/            # Business logic
│   ├── ai_service.py    # classify_issue(), calculate_urgency()
│   └── matching.py      # haversine_distance(), match_volunteers_to_issue()
├── models/
│   └── schema.py        # Pydantic models (NGOData, Volunteer, etc.)
├── database/
│   └── firebase.py      # Firestore CRUD operations (singleton)
└── utils/
    └── datasets.py      # Sample data for testing/demo
```

### Frontend Structure

**Page-JS Mapping:**
- `dashboard.html` → `js/dashboard.js` → `API.getIssues()` → render table
- `upload.html` → `js/upload.js` → `API.uploadIssue()`, `API.uploadCSV()`
- `map.html` → `js/map.js` → `API.getMapMarkers()` → Google Maps markers
- `volunteer.html` → `js/volunteer.js` → `API.registerVolunteer()`, `API.assignTask()`

```
frontend/
├── index.html           # Landing page with stats
├── dashboard.html       # Issues table with filters
├── upload.html          # Form + CSV upload
├── map.html             # Google Maps integration
├── volunteer.html       # Volunteer management
├── js/
│   ├── api.js           # Centralized fetch wrappers (window.API)
│   ├── dashboard.js     # Issues table rendering
│   ├── upload.js        # Form/CSV handling
│   ├── map.js           # Marker creation, filtering
│   └── volunteer.js     # Volunteer registration, matching
└── css/
    └── styles.css       # Responsive styles, utility classes
```

### Key Functions

**AI Classification** (`services/ai_service.py`):
- `classify_issue(text)` - Keyword matching for category (Water, Food, Healthcare, Shelter, Education)
- `calculate_urgency(text, people_count)` - Urgency score 0-1 based on keywords + log(people_count)
- `get_priority_level(urgency)` - High (≥0.7), Medium (≥0.4), Low (<0.4)
- `process_issue(text, people_count)` - Main entry point, returns {category, urgency, priority}

**Volunteer Matching** (`services/matching.py`):
- `haversine_distance(lat1, lng1, lat2, lng2)` - Distance in km
- `calculate_skill_match(volunteer_skills, category)` - Skill relevance score (0-1)
- `calculate_distance_score(distance_km)` - Distance score (0km=1.0, 100km+=0.1)
- `match_volunteers_to_issue(issue, volunteers)` - Combined score (60% skill + 40% distance)

**Frontend API Client** (`js/api.js`):
- All API calls exposed via `window.API` object
- Utility functions: `getUrgencyBadgeClass()`, `getPriorityBadgeClass()`, `getMarkerColor()`

## Configuration

### Firebase Setup
1. Create Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Download service account JSON
4. Set env var: `GOOGLE_APPLICATION_CREDENTIALS=path/to/serviceAccountKey.json`

**Note:** If `GOOGLE_APPLICATION_CREDENTIALS` is not set, the app falls back to a demo project (`demo-project`) for local testing.

### Google Maps API Key
1. Get API key from https://console.cloud.google.com/apis/credentials
2. Edit `frontend/map.html` - replace `YOUR_API_KEY` with actual key

### Environment Variables
Create `backend/.env` with:
```
GOOGLE_APPLICATION_CREDENTIALS=path/to/firebase-key.json
ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080
```

### Firestore Collections
- `issues` - Humanitarian issues with location, category, urgency, status
- `volunteers` - Volunteer profiles with skills, location, availability status
- `tasks` - Task assignments linking issues to volunteers

## Development Notes

- **Routes**: All use FastAPI router prefix pattern (`/upload`, `/ai`, `/volunteer`, `/issues`)
- **CORS**: Configured in `main.py` for `ALLOWED_ORIGINS` env var (default: `localhost:8080`)
- **Demo Data**: `utils/datasets.py` contains 12 sample issues and 8 volunteers; seed via `POST /seed`
- **Frontend Fallback**: Frontend JS includes demo data that loads when backend is unavailable
- **AI Service**: Keyword-based (no ML model); categories and urgency keywords defined in `ai_service.py`
- **Matching Algorithm**: 60% skill match + 40% proximity; skills mapped to categories in `matching.py`
