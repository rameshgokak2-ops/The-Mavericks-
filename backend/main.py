
import os
import secrets
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Header, Depends

from backend.paper_generator import generate_paper

# ==========================================
# GHOSTPAPER BACKEND
# TEAM: THE MAVERICKS
# ==========================================

load_dotenv(Path(__file__).parent / ".env")

API_KEY = os.getenv("GHOSTPAPER_API_KEY")

if not API_KEY:
    raise RuntimeError("GHOSTPAPER_API_KEY is missing")


# ==========================================
# API KEY SECURITY
# ==========================================

def verify_api_key(x_api_key: str = Header(default="")):
    if not secrets.compare_digest(x_api_key, API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key"
        )


app = FastAPI(
    title="GhostPaper API",
    description="Secure Examination Paper Management System",
    version="1.0.0"
)


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():
    return {
        "message": "GhostPaper Backend is running!",
        "team": "The Mavericks",
        "status": "success"
    }


# ==========================================
# HEALTH CHECK API
# ==========================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "GhostPaper Backend"
    }


# ==========================================
# GENERATE EXAMINATION PAPER
# ==========================================

@app.post("/api/papers/generate",
          dependencies=[Depends(verify_api_key)])
def generate_exam_paper():
    try:
        paper = generate_paper()

        return {
            "status": "success",
            "message": "Exam paper generated successfully",
            "paper": paper
        }

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )
