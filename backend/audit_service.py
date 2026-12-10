import logging
import sqlite3

from backend.database import get_connection


logger = logging.getLogger(__name__)


# ==========================================
# GHOST PAPER - AUDIT LOGGING SERVICE
# TEAM: THE MAVERICKS
# ==========================================

VALID_ROLES = {
    "sender",
    "receiver",
    "trustee",
    "system",
    "unknown"
}

VALID_STATUSES = {
    "success",
    "failed",
    "denied"
}


# ==========================================
# RECORD AUDIT EVENT
# ==========================================

def record_audit_log(
    action: str,
    status: str,
    user: dict = None,
    resource_id: str = None,
    details: str = "",
    conn: sqlite3.Connection = None
):

    if status not in VALID_STATUSES:

        raise ValueError("Invalid audit status")


    if not action or not action.strip():

        raise ValueError("Audit action is required")


    user = dict(user) if user else {}

    user_id = user.get("id")

    username = user.get("username") or "anonymous"

    role = user.get("role") or "unknown"


    if role not in VALID_ROLES:

        role = "unknown"


    # USE EXISTING TRANSACTION WHEN PROVIDED

    owns_connection = conn is None

    if owns_connection:

        conn = get_connection()


    try:

        cursor = conn.execute("""
            INSERT INTO audit_logs (
                user_id,
                username,
                role,
                action,
                resource_id,
                status,
                details
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (

            user_id,

            str(username)[:100],

            role,

            action.strip()[:100],

            str(resource_id)[:200]
                if resource_id is not None
                else None,

            status,

            str(details)[:500]

        ))


        if owns_connection:

            conn.commit()


        return cursor.lastrowid


    except sqlite3.Error:

        if owns_connection:

            conn.rollback()

        logger.exception(
            "Failed to record audit event"
        )

        raise


    finally:

        if owns_connection:

            conn.close()