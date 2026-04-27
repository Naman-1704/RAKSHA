# NGO Resource Allocation System

AI-powered platform for matching humanitarian needs with volunteers and resources.

![Dashboard](https://via.placeholder.com/800x400?text=NGO+Resource+Allocation+Dashboard)

## Features

- 📊 **Dashboard** - Real-time overview of all issues with urgency levels
- 📍 **Interactive Map** - Visualize issues on Google Maps with color-coded markers
- 📤 **Data Upload** - Single form or bulk CSV upload with AI classification
- 🤖 **AI Processing** - Automatic issue categorization and urgency scoring
- 👥 **Volunteer Matching** - Smart matching based on skills and distance
- 📋 **Task Assignment** - Assign and track volunteer tasks

## Quick Start

### Prerequisites

- Python 3.8+
- Firebase account (for Firestore)
- Google Maps API key (for map feature)

### 1. Clone & Setup

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Firebase

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Generate a service account key (JSON)
4. Set environment variable:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="path/to/serviceAccountKey.json"
   ```

### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your credentials
```

### 4. Run Backend

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Access API docs at: http://localhost:8000/docs

### 5. Run Frontend

```bash
cd frontend
python -m http.server 8080
```

Open http://localhost:8080 in your browser.

### 6. (Optional) Set Google Maps API Key

Edit `frontend/map.html` and replace `YOUR_API_KEY` with your actual key.

## Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI application
│   ├── routes/              # API endpoints
│   ├── services/            # Business logic
│   ├── models/              # Pydantic schemas
│   ├── database/            # Firestore operations
│   ├── utils/               # Sample datasets
│   └── requirements.txt
└── frontend/
    ├── index.html           # Landing page
    ├── dashboard.html       # Issues dashboard
    ├── upload.html          # Data upload
    ├── map.html             # Google Maps
    ├── volunteer.html       # Volunteer management
    ├── js/                  # JavaScript modules
    └── css/                 # Stylesheets
```

## API Endpoints

### Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/issues/list` | Get all issues (with filters) |
| GET | `/issues/{id}` | Get single issue |
| GET | `/issues/map/markers` | Get map markers |
| GET | `/issues/stats/summary` | Get summary stats |

### Upload
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload/form` | Upload single issue |
| POST | `/upload/csv` | Upload CSV bulk |

### AI Processing
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/classify` | Classify issue text |
| GET | `/ai/stats` | Get AI statistics |

### Volunteers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/volunteer/register` | Register volunteer |
| GET | `/volunteer/list` | List all volunteers |
| GET | `/volunteer/match/{issue_id}` | Get best match |
| POST | `/volunteer/assign` | Assign task |

## AI Classification

The system classifies issues into categories:
- **Water** - Clean water, wells, contamination
- **Food** - Hunger, nutrition, rations
- **Healthcare** - Medical, doctors, medicine
- **Shelter** - Housing, displacement, floods
- **Education** - Schools, teachers, books

Urgency scoring (0-1) based on:
- Keyword severity (emergency, critical, children, etc.)
- Number of people affected (logarithmic scale)

## Sample Data

Seed the database with sample data:

```bash
# Via API
curl -X POST http://localhost:8000/seed
```

Or use the sample CSV in the upload page.

## Screenshots

### Dashboard
Issues table with filtering by status, category, and priority.

### Map
Color-coded markers showing issue locations and urgency levels.

### Volunteer Matching
Automatic matching based on skills and geographic proximity.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Contact

For questions or support, open an issue on GitHub.
