from fastapi import APIRouter, Depends, Query

from backend.database import get_connection
from backend.permissions import require_sender


router = APIRouter(
    prefix="/api/questions",
    tags=["Question Bank"]
)


# ==========================================
# QUESTION BANK STATISTICS
# ==========================================

@router.get("/stats")
def get_question_stats(
    user: dict = Depends(require_sender)
):

    conn = get_connection()

    try:
        stats = conn.execute("""
            SELECT
                COUNT(*) AS total_questions,
                COUNT(DISTINCT topic) AS total_topics,
                COUNT(DISTINCT setter_id) AS total_setters
            FROM questions
        """).fetchone()

        return {
            "status": "success",
            "statistics": dict(stats)
        }

    finally:
        conn.close()


# ==========================================
# GET QUESTIONS WITH SEARCH AND FILTERS
# ==========================================

@router.get("/")
def get_questions(
    search: str = Query(default="", max_length=200),
    topic: int | None = Query(default=None, ge=1, le=10),
    difficulty: float | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    user: dict = Depends(require_sender)
):

    conn = get_connection()

    try:
        conditions = []
        parameters = []

        if search.strip():
            conditions.append("question_text LIKE ?")
            parameters.append(f"%{search.strip()}%")

        if topic is not None:
            conditions.append("topic = ?")
            parameters.append(topic)

        if difficulty is not None:
            conditions.append("difficulty = ?")
            parameters.append(difficulty)

        where_clause = ""

        if conditions:
            where_clause = " WHERE " + " AND ".join(conditions)

        total = conn.execute(
            "SELECT COUNT(*) FROM questions" + where_clause,
            parameters
        ).fetchone()[0]

        offset = (page - 1) * limit

        questions = conn.execute(
            """
            SELECT
                id,
                topic,
                setter_id,
                question_text,
                difficulty,
                marks
            FROM questions
            """
            + where_clause
            + " ORDER BY id LIMIT ? OFFSET ?",
            parameters + [limit, offset]
        ).fetchall()

        return {
            "status": "success",
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": (total + limit - 1) // limit,
            "questions": [
                dict(question) for question in questions
            ]
        }

    finally:
        conn.close()