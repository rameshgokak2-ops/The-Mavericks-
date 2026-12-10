import sqlite3
import logging

from fastapi import APIRouter, Depends, HTTPException

from backend.database import get_connection
from backend.permissions import require_receiver


# ==========================================
# RECEIVER MANAGEMENT API
# TEAM: THE MAVERICKS
# ==========================================

router = APIRouter(
    prefix="/api/receiver",
    tags=["Receiver Dashboard"]
)

logger = logging.getLogger(__name__)


# ==========================================
# RECEIVER DASHBOARD
# RECEIVER ACCESS ONLY
# ==========================================

@router.get("/dashboard")
def get_receiver_dashboard(
    user: dict = Depends(require_receiver)
):

    conn = get_connection()

    try:

        conn.execute("BEGIN")

        # IDENTIFY AUTHORIZED CENTRE

        centre = conn.execute(
            """
            SELECT
                c.id,
                c.centre_id,
                c.centre_name,
                c.location,
                c.is_active

            FROM receiver_centres rc

            JOIN exam_centres c
                ON c.id = rc.centre_id

            JOIN users u
                ON u.id = rc.user_id

            WHERE rc.user_id = ?
                AND u.role = 'receiver'
                AND u.is_active = 1
                AND c.is_active = 1
            """,
            (user["id"],)
        ).fetchone()

        if not centre:

            raise HTTPException(
                status_code=403,
                detail="No authorized active centre is linked to this account."
            )


        # RETRIEVE OWN CENTRE ASSIGNMENTS

        rows = conn.execute(
            """
            SELECT
                b.batch_id,
                b.batch_name,
                p.paper_id,
                p.total_questions,
                p.total_marks,
                a.assigned_at

            FROM paper_assignments a

            JOIN exam_batches b
                ON b.id = a.batch_id

            JOIN exam_papers p
                ON p.id = a.paper_id
                AND p.batch_id = a.batch_id

            WHERE a.centre_id = ?

            ORDER BY a.id DESC
            """,
            (centre["id"],)
        ).fetchall()


        # PREPARE ASSIGNMENT METADATA

        assignments = []

        for row in rows:

            assignment = dict(row)

            assignment["assignment_status"] = "assigned"

            assignment["security_status"] = "pending"

            assignment["release_status"] = "locked"

            assignment["paper_access"] = False

            assignments.append(assignment)


        # RETURN RECEIVER DASHBOARD

        return {

            "status": "success",

            "receiver": {
                "username": user["username"],
                "full_name": user["full_name"],
                "role": user["role"]
            },

            "centre": {
                "centre_id": centre["centre_id"],
                "centre_name": centre["centre_name"],
                "location": centre["location"],
                "is_active": bool(centre["is_active"])
            },

            "statistics": {
                "assigned_papers": len(assignments),
                "released_papers": 0,
                "locked_papers": len(assignments)
            },

            "device_verification": "pending",

            "security_status": "pending",

            "assignments": assignments

        }


    except sqlite3.Error as error:

        logger.exception(
            "Receiver dashboard retrieval failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve receiver dashboard."
        ) from error


    finally:

        conn.close()