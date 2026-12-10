import sqlite3
import logging

from fastapi import APIRouter, Depends, HTTPException, Query

from backend.database import get_connection
from backend.permissions import require_sender


# ==========================================
# EXAMINATION CENTRE MANAGEMENT
# TEAM: THE MAVERICKS
# ==========================================

router = APIRouter(
    prefix="/api/centres",
    tags=["Examination Centres"]
)

logger = logging.getLogger(__name__)


# ==========================================
# CENTRE STATISTICS
# ==========================================

@router.get("/stats")
def get_centre_statistics(
    user: dict = Depends(require_sender)
):

    conn = get_connection()

    try:

        stats = conn.execute(
            """
            SELECT
                COUNT(*) AS total_centres,

                COALESCE(SUM(
                    CASE WHEN is_active = 1
                    THEN 1 ELSE 0 END
                ), 0) AS active_centres,

                COALESCE(SUM(
                    CASE WHEN is_active = 0
                    THEN 1 ELSE 0 END
                ), 0) AS inactive_centres

            FROM exam_centres
            """
        ).fetchone()

        return {
            "status": "success",
            "statistics": dict(stats)
        }

    except sqlite3.Error as error:

        logger.exception("Centre statistics failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve centre statistics."
        ) from error

    finally:

        conn.close()


# ==========================================
# LIST, SEARCH AND FILTER CENTRES
# ==========================================

@router.get("")
def get_centres(

    search: str = Query(default="", max_length=200),

    location: str = Query(default="", max_length=100),

    is_active: bool | None = Query(default=None),

    page: int = Query(default=1, ge=1),

    limit: int = Query(default=20, ge=1, le=100),

    user: dict = Depends(require_sender)

):

    conn = get_connection()

    try:

        conditions = []
        parameters = []

        if search.strip():

            search_value = f"%{search.strip()}%"

            conditions.append(
                """
                (
                    centre_id LIKE ?
                    OR centre_name LIKE ?
                    OR location LIKE ?
                )
                """
            )

            parameters.extend([
                search_value,
                search_value,
                search_value
            ])

        if location.strip():

            conditions.append("location = ?")

            parameters.append(location.strip())

        if is_active is not None:

            conditions.append("is_active = ?")

            parameters.append(int(is_active))

        where_clause = ""

        if conditions:

            where_clause = (
                " WHERE " + " AND ".join(conditions)
            )

        total = conn.execute(
            "SELECT COUNT(*) FROM exam_centres"
            + where_clause,
            parameters
        ).fetchone()[0]

        offset = (page - 1) * limit

        rows = conn.execute(
            """
            SELECT
                centre_id,
                centre_name,
                location,
                is_active,
                created_at

            FROM exam_centres
            """
            + where_clause
            + """
            ORDER BY centre_id
            LIMIT ? OFFSET ?
            """,
            parameters + [limit, offset]
        ).fetchall()

        centres = []

        for row in rows:

            centre = dict(row)

            centre["is_active"] = bool(
                centre["is_active"]
            )

            centres.append(centre)

        return {

            "status": "success",

            "total_centres": total,

            "page": page,

            "limit": limit,

            "total_pages": (total + limit - 1) // limit,

            "centres": centres

        }

    except sqlite3.Error as error:

        logger.exception("Centre retrieval failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve examination centres."
        ) from error

    finally:

        conn.close()


# ==========================================
# RETRIEVE INDIVIDUAL CENTRE
# ==========================================

@router.get("/{centre_id}")
def get_centre(

    centre_id: str,

    user: dict = Depends(require_sender)

):

    conn = get_connection()

    try:

        row = conn.execute(
            """
            SELECT
                centre_id,
                centre_name,
                location,
                is_active,
                created_at

            FROM exam_centres

            WHERE centre_id = ?
            """,

            (centre_id,)

        ).fetchone()

        if not row:

            raise HTTPException(
                status_code=404,
                detail="Examination centre not found."
            )

        centre = dict(row)

        centre["is_active"] = bool(
            centre["is_active"]
        )

        return {
            "status": "success",
            "centre": centre
        }

    except sqlite3.Error as error:

        logger.exception("Centre details retrieval failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve centre details."
        ) from error

    finally:

        conn.close()