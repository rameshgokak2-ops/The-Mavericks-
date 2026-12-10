import json
import sqlite3
import logging

from collections import Counter

from fastapi import APIRouter, Depends, HTTPException, Query

from backend.database import get_connection
from backend.permissions import require_sender


# ==========================================
# BATCH HISTORY AND RETRIEVAL
# TEAM: THE MAVERICKS
# ==========================================

router = APIRouter(
    prefix="/api/batches",
    tags=["Batch History"]
)

logger = logging.getLogger(__name__)


# ==========================================
# GET SAVED EXAMINATION BATCHES
# SENDER ACCESS ONLY
# ==========================================

@router.get("")
def get_saved_batches(

    page: int = Query(default=1, ge=1),

    limit: int = Query(default=20, ge=1, le=100),

    user: dict = Depends(require_sender)

):

    conn = get_connection()

    try:

        total = conn.execute(
            """
            SELECT COUNT(*)
            FROM exam_batches
            """
        ).fetchone()[0]

        offset = (page - 1) * limit

        rows = conn.execute(
            """
            SELECT
                b.batch_id,
                b.batch_name,
                b.total_papers,
                b.questions_per_paper,
                b.fairness_passed,
                b.created_at,
                u.username AS created_by,

                (
                    SELECT COUNT(*)
                    FROM paper_assignments a
                    WHERE a.batch_id = b.id
                ) AS assigned_centres

            FROM exam_batches b

            JOIN users u
                ON u.id = b.created_by

            ORDER BY b.id DESC

            LIMIT ? OFFSET ?
            """,

            (limit, offset)

        ).fetchall()


        batches = []

        for row in rows:

            batch = dict(row)

            batch["fairness_passed"] = bool(
                batch["fairness_passed"]
            )

            batch["storage_status"] = "persisted"

            batch["security_status"] = "pending"

            batches.append(batch)


        return {

            "status": "success",

            "total_batches": total,

            "page": page,

            "limit": limit,

            "total_pages": (total + limit - 1) // limit,

            "batches": batches

        }


    except sqlite3.Error as error:

        logger.exception("Batch history retrieval failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve examination batches."
        ) from error


    finally:

        conn.close()


# ==========================================
# RETRIEVE SPECIFIC EXAMINATION BATCH
# SENDER ACCESS ONLY
# ==========================================

@router.get("/{batch_id}")
def get_saved_batch(

    batch_id: str,

    user: dict = Depends(require_sender)

):

    conn = get_connection()

    try:

        conn.execute("BEGIN")

        batch = conn.execute(
            """
            SELECT *
            FROM exam_batches
            WHERE batch_id = ?
            """,

            (batch_id,)

        ).fetchone()


        if not batch:

            raise HTTPException(
                status_code=404,
                detail="Examination batch not found."
            )


        # ==================================
        # RETRIEVE PAPER RECORDS
        # ==================================

        paper_rows = conn.execute(
            """
            SELECT
                p.id,
                p.paper_id,
                p.paper_number,
                p.total_questions,
                p.total_marks,
                p.question_signature,
                c.centre_id

            FROM exam_papers p

            LEFT JOIN paper_assignments a
                ON a.paper_id = p.id

            LEFT JOIN exam_centres c
                ON c.id = a.centre_id

            WHERE p.batch_id = ?

            ORDER BY p.paper_number
            """,

            (batch["id"],)

        ).fetchall()


        # ==================================
        # RETRIEVE QUESTION METADATA ONLY
        # ==================================

        question_rows = conn.execute(
            """
            SELECT
                pq.paper_id,
                q.topic,
                q.difficulty,
                q.setter_id,
                q.marks

            FROM paper_questions pq

            JOIN exam_papers p
                ON p.id = pq.paper_id

            JOIN questions q
                ON q.id = pq.question_id

            WHERE p.batch_id = ?

            ORDER BY pq.paper_id, pq.question_number
            """,

            (batch["id"],)

        ).fetchall()


        questions_by_paper = {}

        for question in question_rows:

            questions_by_paper.setdefault(
                question["paper_id"], []
            ).append(question)


        # ==================================
        # PREPARE PAPER SUMMARIES
        # ==================================

        papers = []

        signatures = set()

        total_question_mappings = 0


        for paper in paper_rows:

            questions = questions_by_paper.get(
                paper["id"], []
            )

            topic_distribution = Counter(
                q["topic"] for q in questions
            )

            difficulty_distribution = Counter(
                q["difficulty"] for q in questions
            )

            setter_distribution = Counter(
                q["setter_id"] for q in questions
            )


            if len(questions) != paper["total_questions"]:

                raise ValueError(
                    "Stored question count mismatch."
                )


            signatures.add(
                paper["question_signature"]
            )

            total_question_mappings += len(questions)


            papers.append({

                "paper_id": paper["paper_id"],

                "paper_number": paper["paper_number"],

                "total_questions": paper["total_questions"],

                "total_marks": paper["total_marks"],

                "topic_distribution":
                    dict(topic_distribution),

                "difficulty_distribution":
                    dict(difficulty_distribution),

                "maximum_setter_questions":
                    max(setter_distribution.values(), default=0),

                "centre_id": paper["centre_id"],

                "security_status": "pending"

            })


        # ==================================
        # VERIFY STORED RECORD COUNTS
        # ==================================

        if len(papers) != batch["total_papers"]:

            raise ValueError(
                "Stored paper count mismatch."
            )


        if len(signatures) != len(papers):

            raise ValueError(
                "Duplicate stored paper signatures."
            )


        fairness_results = json.loads(
            batch["fairness_results"]
        )


        # ==================================
        # RETURN SAVED BATCH
        # ==================================

        return {

            "status": "success",

            "message": "Saved examination batch retrieved successfully",

            "batch_id": batch["batch_id"],

            "batch_name": batch["batch_name"],

            "created_at": batch["created_at"],

            "total_papers": len(papers),

            "unique_papers": len(signatures),

            "questions_per_paper":
                batch["questions_per_paper"],

            "total_question_mappings":
                total_question_mappings,

            "fairness": {

                "passed": bool(
                    batch["fairness_passed"]
                ),

                "results": fairness_results

            },

            "storage_status": "persisted",

            "security_status": "pending",

            "papers": papers

        }


    except (sqlite3.Error, ValueError) as error:

        logger.exception("Saved batch retrieval failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve stored examination batch."
        ) from error


    finally:

        conn.close()