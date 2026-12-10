
from fastapi import FastAPI, HTTPException
from backend.paper_generator import generate_paper

# ==========================================
# GHOSTPAPER BACKEND
# TEAM: THE MAVERICKS
# ==========================================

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

@app.post("/api/papers/generate")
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
