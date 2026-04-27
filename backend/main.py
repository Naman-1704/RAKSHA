"""FastAPI backend for NGO Resource Allocation System."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

# Import routes
from routes import upload, ai, volunteer, issues

# Initialize FastAPI app
app = FastAPI(
    title="NGO Resource Allocation System",
    description="AI-powered platform for matching NGO resources to humanitarian needs",
    version="1.0.0"
)

# Configure CORS
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:8080,http://127.0.0.1:8080").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(upload.router)
app.include_router(ai.router)
app.include_router(volunteer.router)
app.include_router(issues.router)


@app.get("/")
async def root():
    """Root endpoint - API health check."""
    return {
        "message": "NGO Resource Allocation System API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


# Seed data endpoint (for development)
@app.post("/seed")
async def seed_data():
    """Seed database with sample data for testing."""
    from database.firebase import db
    from utils.datasets import seed_database

    try:
        result = seed_database(db)
        return {
            "success": True,
            "message": "Database seeded successfully",
            "data": result
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
