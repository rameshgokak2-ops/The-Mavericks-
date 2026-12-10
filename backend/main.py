import os
import secrets
import sqlite3
import logging

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Header, Depends

from backend.paper_generator import generate_paper
from backend.batch_generator import generate_batch
from backend.paper_storage import save_exam_batch
from backend.audit_service import record_audit_log

from backend.auth_routes import router as auth_router
from backend.question_routes import router as question_router
from backend.batch_routes import router as batch_router
from backend.centre_routes import router as centre_router
from backend.assignment_routes import router as assignment_router
from backend.receiver_routes import router as receiver_router
from backend.dashboard_routes import router as dashboard_router
from backend.audit_routes import router as audit_router

from backend.permissions import require_sender


# ==========================================
# GHOSTPAPER BACKEND
# TEAM: THE MAVERICKS
# ==========================================

load_dotenv(Path(__file__).parent / ".env")

API_KEY = os.getenv("GHOSTPAPER_API_KEY")

if not API_KEY:
    raise RuntimeError("GHOSTPAPER_API_KEY is missing")


logger = logging.getLogger(__name__)


# ==========================================
# SAFE AUDIT LOGGING
# ==========================================

def log_generation_event(
    action,
    status,
    user,
    details,
    resource_id=None
):

    try:

        record_audit_log(

            action=action,

            status=status,

            user=user,

            resource_id=resource_id,

            details=details

        )

    except Exception:

        logger.exception(
            "Unable to persist generation audit event"
        )


# ==========================================
# API KEY SECURITY
# ==========================================

def verify_api_key(x_api_key: str = Header(default="")):

    if not secrets.compare_digest(x_api_key, API_KEY):

        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key"
        )


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="GhostPaper API",
    description="Secure Examination Paper Management System",
    version="1.0.0"
)


# ==========================================
# REGISTER API ROUTERS
# ==========================================

app.include_router(auth_router)
app.include_router(question_router)
app.include_router(batch_router)
app.include_router(centre_router)
app.include_router(assignment_router)
app.include_router(receiver_router)
app.include_router(dashboard_router)
app.include_router(audit_router)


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
# GENERATE SINGLE EXAMINATION PAPER
# SENDER ACCESS ONLY
# ==========================================

@app.post("/api/papers/generate")
def generate_exam_paper(
    user: dict = Depends(require_sender)
):

    try:

        paper = generate_paper()


        # RECORD SUCCESSFUL PAPER GENERATION

        log_generation_event(

            action="PAPER_GENERATION",

            status="success",

            user=user,

            details=(
                f"Generated examination paper with "
                f"{paper['total_questions']} questions. "
                "Paper not permanently stored."
            )

        )


        return {

            "status": "success",

            "message": "Exam paper generated successfully",

            "paper": paper,

            "storage_status": "not_persisted",

            "security_status": "pending"

        }


    except ValueError as error:

        log_generation_event(

            action="PAPER_GENERATION",

            status="failed",

            user=user,

            details="Paper generation validation failed"

        )

        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error


    except sqlite3.Error as error:

        logger.exception(
            "Paper generation database operation failed"
        )

        log_generation_event(

            action="PAPER_GENERATION",

            status="failed",

            user=user,

            details="Paper generation database operation failed"

        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate examination paper."
        ) from error


# ==========================================
# GENERATE AND SAVE 500 DISTINCT PAPERS
# SENDER ACCESS ONLY
# ==========================================

@app.post("/api/papers/generate-batch")
def generate_exam_batch(
    user: dict = Depends(require_sender)
):

    try:

        # GENERATE 500 DISTINCT PAPERS

        result = generate_batch(500)


        # VALIDATE AND SAVE THE BATCH

        saved_batch = save_exam_batch(

            batch_result=result,

            created_by=user["id"],

            batch_name="Demo Examination Batch"

        )


        # RECORD SUCCESSFUL BATCH GENERATION

        log_generation_event(

            action="BATCH_GENERATION",

            status="success",

            user=user,

            resource_id=saved_batch["batch_id"],

            details=(
                f"Generated and stored "
                f"{saved_batch['total_papers']} distinct "
                "examination papers."
            )

        )


        # RETURN PERMANENT STORAGE RESULTS

        return saved_batch


    except ValueError as error:

        log_generation_event(

            action="BATCH_GENERATION",

            status="failed",

            user=user,

            details="Batch generation or validation failed"

        )

        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error


    except PermissionError as error:

        log_generation_event(

            action="BATCH_GENERATION",

            status="denied",

            user=user,

            details="Batch generation permission denied"

        )

        raise HTTPException(
            status_code=403,
            detail="Permission denied"
        ) from error


    except sqlite3.Error as error:

        logger.exception(
            "Examination batch storage failed"
        )

        log_generation_event(

            action="BATCH_GENERATION",

            status="failed",

            user=user,

            details="Examination batch storage failed"

        )

        raise HTTPException(
            status_code=500,
            detail="Unable to save examination batch."
        ) from error