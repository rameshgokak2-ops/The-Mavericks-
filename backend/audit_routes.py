import sqlite3
import logging

from fastapi import APIRouter, Depends, HTTPException, Query

from backend.database import get_connection
from backend.auth_routes import get_current_user
from backend.permissions import log_access_denied

from fastapi import Request


# ==========================================
# GHOSTPAPER AUDIT LOGS API
# TEAM: THE MAVERICKS
# ==========================================

router = APIRouter(
    prefix="/api/audit",
    tags=["Audit Logs"]
)

logger = logging.getLogger(__name__)


# ==========================================
# AUDIT ACCESS PERMISSION
# SENDER AND TRUSTEE ONLY
# ==========================================

def require_audit_access(
    request: Request,
    session: dict = Depends(get_current_user)
):

    user = session["user"]

    if user["role"] not in ("sender", "trustee"):

        log_access_denied(
            request=request,
            user=user,
            required_role="sender or trustee"
        )

        raise HTTPException(
            status_code=403,
            detail="Audit access permission denied."
        )

    return user


# ==========================================
# AUDIT STATISTICS
# ==========================================

@router.get("/stats")
def get_audit_statistics(
    user: dict = Depends(require_audit_access)
):

    conn = get_connection()

    try:

        row = conn.execute("""
            SELECT
                COUNT(*) AS total_events,

                SUM(
                    CASE WHEN status = 'success'
                    THEN 1 ELSE 0 END
                ) AS successful_events,

                SUM(
                    CASE WHEN status = 'failed'
                    THEN 1 ELSE 0 END
                ) AS failed_events,

                SUM(
                    CASE WHEN status = 'denied'
                    THEN 1 ELSE 0 END
                ) AS denied_events

            FROM audit_logs
        """).fetchone()

        return {

            "status": "success",

            "statistics": {

                "total_events":
                    row["total_events"] or 0,

                "successful_events":
                    row["successful_events"] or 0,

                "failed_events":
                    row["failed_events"] or 0,

                "denied_events":
                    row["denied_events"] or 0

            },

            "integrity_status": "not_verified"

        }

    except sqlite3.Error as error:

        logger.exception(
            "Unable to retrieve audit statistics"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve audit statistics."
        ) from error

    finally:

        conn.close()


# ==========================================
# RETRIEVE AUDIT LOGS
# SEARCH, FILTER AND PAGINATION
# ==========================================

@router.get("/logs")
def get_audit_logs(

    search: str = Query(
        default="",
        max_length=200
    ),

    action: str = Query(
        default="",
        max_length=100
    ),

    status: str = Query(
        default="",
        max_length=20
    ),

    role: str = Query(
        default="",
        max_length=20
    ),

    page: int = Query(
        default=1,
        ge=1
    ),

    limit: int = Query(
        default=20,
        ge=1,
        le=100
    ),

    user: dict = Depends(require_audit_access)

):

    # VALIDATE FILTERS

    if status and status not in (
        "success",
        "failed",
        "denied"
    ):

        raise HTTPException(
            status_code=422,
            detail="Invalid audit status."
        )


    if role and role not in (
        "sender",
        "receiver",
        "trustee",
        "system",
        "unknown"
    ):

        raise HTTPException(
            status_code=422,
            detail="Invalid audit role."
        )


    conn = get_connection()

    try:

        conn.execute("BEGIN")

        conditions = []

        parameters = []


        # ==================================
        # SEARCH FILTER
        # ==================================

        if search.strip():

            search_value = f"%{search.strip()}%"

            conditions.append("""
                (
                    username LIKE ?
                    OR action LIKE ?
                    OR resource_id LIKE ?
                    OR details LIKE ?
                )
            """)

            parameters.extend([
                search_value,
                search_value,
                search_value,
                search_value
            ])


        # ==================================
        # ACTION FILTER
        # ==================================

        if action:

            conditions.append("action = ?")

            parameters.append(action)


        # ==================================
        # STATUS FILTER
        # ==================================

        if status:

            conditions.append("status = ?")

            parameters.append(status)


        # ==================================
        # ROLE FILTER
        # ==================================

        if role:

            conditions.append("role = ?")

            parameters.append(role)


        where_clause = ""

        if conditions:

            where_clause = (
                " WHERE " + " AND ".join(conditions)
            )


        # ==================================
        # COUNT MATCHING RECORDS
        # ==================================

        total = conn.execute(

            f"""
            SELECT COUNT(*) AS total
            FROM audit_logs
            {where_clause}
            """,

            parameters

        ).fetchone()["total"]


        # ==================================
        # PAGINATION
        # ==================================

        offset = (page - 1) * limit

        total_pages = (total + limit - 1) // limit


        # ==================================
        # RETRIEVE AUDIT RECORDS
        # ==================================

        rows = conn.execute(

            f"""
            SELECT
                id,
                username,
                role,
                action,
                resource_id,
                status,
                details,
                created_at

            FROM audit_logs

            {where_clause}

            ORDER BY id DESC

            LIMIT ? OFFSET ?
            """,

            parameters + [limit, offset]

        ).fetchall()


        logs = []

        for row in rows:

            logs.append(dict(row))


        return {

            "status": "success",

            "total_logs": total,

            "page": page,

            "limit": limit,

            "total_pages": total_pages,

            "integrity_status": "not_verified",

            "logs": logs

        }


    except sqlite3.Error as error:

        logger.exception(
            "Unable to retrieve audit logs"
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve audit logs."
        ) from error


    finally:

        conn.close()