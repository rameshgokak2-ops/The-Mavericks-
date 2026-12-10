import sqlite3
import logging

from fastapi import APIRouter, Depends, HTTPException

from backend.database import get_connection
from backend.permissions import require_sender


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Sender Dashboard"]
)

logger = logging.getLogger(__name__)


# ==========================================
# LIVE SENDER DASHBOARD
# ==========================================

@router.get("/sender")
def get_sender_dashboard(
    user: dict = Depends(require_sender)
):

    conn = get_connection()

    try:

        conn.execute("BEGIN")

        # ==================================
        # QUESTION BANK STATISTICS
        # ==================================

        questions = conn.execute("""
            SELECT
                COUNT(*) AS total_questions,
                COUNT(DISTINCT topic) AS total_topics,
                COUNT(DISTINCT setter_id) AS total_setters
            FROM questions
        """).fetchone()


        # ==================================
        # EXAMINATION CENTRE STATISTICS
        # ==================================

        centres = conn.execute("""
            SELECT
                COUNT(*) AS total_centres,
                COUNT(
                    CASE WHEN is_active = 1 THEN 1 END
                ) AS active_centres,
                COUNT(
                    CASE WHEN is_active = 0 THEN 1 END
                ) AS inactive_centres
            FROM exam_centres
        """).fetchone()


        # ==================================
        # BATCH STATISTICS
        # ==================================

        batches = conn.execute("""
            SELECT
                COUNT(*) AS total_batches,
                COUNT(
                    CASE WHEN fairness_passed = 1 THEN 1 END
                ) AS fairness_passed_batches
            FROM exam_batches
        """).fetchone()


        # ==================================
        # PAPER STATISTICS
        # ==================================

        total_papers = conn.execute("""
            SELECT COUNT(*)
            FROM exam_papers
        """).fetchone()[0]


        # ==================================
        # ASSIGNMENT STATISTICS
        # ==================================

        assignments = conn.execute("""
            SELECT
                COUNT(*) AS assigned_papers,
                COUNT(DISTINCT centre_id) AS assigned_centres
            FROM paper_assignments
        """).fetchone()


        # ==================================
        # TRUSTEE ACCOUNT STATISTICS
        # ==================================

        registered_trustees = conn.execute("""
            SELECT COUNT(*)
            FROM users
            WHERE role = 'trustee'
            AND is_active = 1
        """).fetchone()[0]


        # ==================================
        # RECEIVER ACCOUNT STATISTICS
        # ==================================

        registered_receivers = conn.execute("""
            SELECT COUNT(*)
            FROM users
            WHERE role = 'receiver'
            AND is_active = 1
        """).fetchone()[0]


        # ==================================
        # RECENT EXAMINATION BATCHES
        # ==================================

        recent_batches = conn.execute("""
            SELECT
                b.batch_id,
                b.batch_name,
                b.total_papers,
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

            LIMIT 5
        """).fetchall()


        # ==================================
        # RECENT PAPER ASSIGNMENTS
        # ==================================

        recent_assignments = conn.execute("""
            SELECT
                b.batch_id,
                b.batch_name,
                p.paper_id,
                c.centre_id,
                c.centre_name,
                a.assigned_at,
                u.username AS assigned_by

            FROM paper_assignments a

            JOIN exam_batches b
                ON b.id = a.batch_id

            JOIN exam_papers p
                ON p.id = a.paper_id

            JOIN exam_centres c
                ON c.id = a.centre_id

            JOIN users u
                ON u.id = a.assigned_by

            ORDER BY a.id DESC

            LIMIT 5
        """).fetchall()


        # ==================================
        # BUILD RESPONSE
        # ==================================

        return {

            "status": "success",

            "sender": {

                "username": user["username"],
                "full_name": user["full_name"],
                "role": user["role"]

            },

            "statistics": {

                "total_questions":
                    questions["total_questions"],

                "total_topics":
                    questions["total_topics"],

                "total_setters":
                    questions["total_setters"],

                "total_centres":
                    centres["total_centres"],

                "active_centres":
                    centres["active_centres"],

                "inactive_centres":
                    centres["inactive_centres"],

                "total_batches":
                    batches["total_batches"],

                "fairness_passed_batches":
                    batches["fairness_passed_batches"],

                "total_papers":
                    total_papers,

                "assigned_papers":
                    assignments["assigned_papers"],

                "unassigned_papers":
                    total_papers - assignments["assigned_papers"],

                "assigned_centres":
                    assignments["assigned_centres"],

                "registered_trustees":
                    registered_trustees,

                "registered_receivers":
                    registered_receivers

            },

            "release_requirements": {

                "required_trustees": 5,

                "minimum_approvals": 3,

                "questions_per_paper": 90,

                "security_status": "pending",

                "release_status": "unavailable"

            },

            "connectivity_scenario": {

                "expected_online_centres": 400,

                "expected_offline_centres": 100,

                "offline_percentage": 20,

                "is_live_data": False

            },

            "recent_batches": [

                {
                    **dict(batch),

                    "fairness_passed":
                        bool(batch["fairness_passed"])
                }

                for batch in recent_batches

            ],

            "recent_assignments": [

                dict(assignment)

                for assignment in recent_assignments

            ]

        }


    except sqlite3.Error as error:

        logger.exception(
            "Sender dashboard retrieval failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve sender dashboard."
        ) from error


    finally:

        conn.close()