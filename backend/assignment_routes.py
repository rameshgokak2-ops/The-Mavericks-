import sqlite3
import logging

from fastapi import APIRouter, Depends, HTTPException

from backend.database import get_connection
from backend.permissions import require_sender
from backend.paper_assignment import assign_papers_to_centres
from backend.audit_service import record_audit_log


# ==========================================
# PAPER ASSIGNMENT API
# TEAM: THE MAVERICKS
# ==========================================

router = APIRouter(
    prefix="/api/assignments",
    tags=["Paper Assignment"]
)

logger = logging.getLogger(__name__)


# ==========================================
# ASSIGNMENT AUDIT LOGGING
# ==========================================

def log_assignment_event(
    user,
    batch_id,
    status,
    details
):

    try:

        record_audit_log(

            action="PAPER_ASSIGNMENT",

            status=status,

            user=user,

            resource_id=batch_id,

            details=details

        )

    except Exception:

        logger.exception(
            "Unable to persist paper assignment audit event"
        )


# ==========================================
# AUTOMATIC PAPER ASSIGNMENT
# SENDER ACCESS ONLY
# ==========================================

@router.post("/{batch_id}/assign")
def assign_batch(
    batch_id: str,
    user: dict = Depends(require_sender)
):

    try:

        result = assign_papers_to_centres(

            batch_id=batch_id,

            assigned_by=user["id"]

        )


        # RECORD SUCCESSFUL ASSIGNMENT REQUEST

        log_assignment_event(

            user=user,

            batch_id=batch_id,

            status="success",

            details=(
                "Paper assignment request completed. "
                f"Assigned centres: "
                f"{result.get('assigned_centres', 0)}."
            )

        )

        return result


    # ======================================
    # BATCH NOT FOUND
    # ======================================

    except LookupError as error:

        log_assignment_event(

            user=user,

            batch_id=batch_id,

            status="failed",

            details="Examination batch not found"

        )

        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error


    # ======================================
    # ASSIGNMENT VALIDATION FAILURE
    # ======================================

    except ValueError as error:

        log_assignment_event(

            user=user,

            batch_id=batch_id,

            status="failed",

            details="Paper assignment validation failed"

        )

        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error


    # ======================================
    # PERMISSION DENIED
    # ======================================

    except PermissionError as error:

        log_assignment_event(

            user=user,

            batch_id=batch_id,

            status="denied",

            details="Paper assignment permission denied"

        )

        raise HTTPException(
            status_code=403,
            detail="Permission denied."
        ) from error


    # ======================================
    # DATABASE FAILURE
    # ======================================

    except sqlite3.Error as error:

        logger.exception(
            "Paper assignment failed"
        )

        log_assignment_event(

            user=user,

            batch_id=batch_id,

            status="failed",

            details="Paper assignment database operation failed"

        )

        raise HTTPException(
            status_code=500,
            detail="Unable to complete paper assignment."
        ) from error


# ==========================================
# RETRIEVE BATCH ASSIGNMENTS
# SENDER ACCESS ONLY
# ==========================================

@router.get("/{batch_id}")
def get_batch_assignments(
    batch_id: str,
    user: dict = Depends(require_sender)
):

    conn = get_connection()

    try:

        conn.execute("BEGIN")

        batch = conn.execute(
            """
            SELECT
                id,
                batch_id,
                batch_name,
                total_papers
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


        rows = conn.execute(
            """
            SELECT
                c.centre_id,
                c.centre_name,
                c.location,
                p.paper_id,
                p.paper_number,
                a.assigned_at,
                u.username AS assigned_by

            FROM paper_assignments a

            JOIN exam_centres c
                ON c.id = a.centre_id

            JOIN exam_papers p
                ON p.id = a.paper_id

            JOIN users u
                ON u.id = a.assigned_by

            WHERE a.batch_id = ?

            ORDER BY c.centre_id
            """,
            (batch["id"],)
        ).fetchall()


        assignments = []

        for row in rows:

            assignment = dict(row)

            assignment["assignment_status"] = "assigned"

            assignment["security_status"] = "pending"

            assignments.append(assignment)


        assigned_count = len(assignments)

        total_papers = batch["total_papers"]


        if assigned_count == 0:

            assignment_status = "not_assigned"

        elif assigned_count == total_papers:

            assignment_status = "completed"

        else:

            assignment_status = "partial"


        return {

            "status": "success",

            "batch_id": batch["batch_id"],

            "batch_name": batch["batch_name"],

            "total_papers": total_papers,

            "assigned_centres": assigned_count,

            "unassigned_papers": (
                total_papers - assigned_count
            ),

            "assignment_status": assignment_status,

            "security_status": "pending",

            "assignments": assignments

        }


    except sqlite3.Error as error:

        logger.exception(
            "Unable to retrieve paper assignments"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve paper assignments."
        ) from error


    finally:

        conn.close()