import time
import logging

from fastapi import APIRouter, HTTPException, Response, Request
from pydantic import BaseModel, Field

from backend.database import get_connection
from backend.audit_service import record_audit_log

from backend.auth import (
    verify_password,
    generate_session_token,
    hash_session_token,
    get_session_expiry,
    SESSION_DURATION
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)

COOKIE_NAME = "ghostpaper_session"

logger = logging.getLogger(__name__)


class LoginRequest(BaseModel):

    username: str = Field(
        min_length=1,
        max_length=100
    )

    password: str = Field(
        min_length=1,
        max_length=256
    )


# ==========================================
# UNAUTHENTICATED ACCESS AUDIT
# ==========================================

def log_unauthenticated_access(request: Request):

    route = request.scope.get("route")

    route_path = getattr(
        route,
        "path",
        "Protected API"
    )

    # IGNORE ROUTINE SESSION VERIFICATION

    if route_path == "/api/auth/me":

        return

    try:

        record_audit_log(

            action="UNAUTHORIZED_ACCESS",

            status="denied",

            resource_id=route_path,

            details=(
                f"Method: {request.method}. "
                "Missing or invalid authentication session."
            )

        )

    except Exception:

        logger.exception(
            "Unable to record unauthenticated access"
        )


# ==========================================
# LOGIN API
# ==========================================

@router.post("/login")
def login(data: LoginRequest, response: Response):

    conn = get_connection()

    try:

        username = data.username.strip()

        user = conn.execute("""
            SELECT * FROM users
            WHERE username = ?
            AND is_active = 1
        """, (username,)).fetchone()


        # ==================================
        # FAILED LOGIN
        # ==================================

        if not user or not verify_password(
            data.password,
            user["password_hash"]
        ):

            record_audit_log(

                action="LOGIN",

                status="failed",

                details="Invalid login credentials",

                conn=conn

            )

            conn.commit()

            raise HTTPException(
                status_code=401,
                detail="Invalid username or password"
            )


        # ==================================
        # CREATE AUTHENTICATED SESSION
        # ==================================

        token = generate_session_token()

        conn.execute("""
            INSERT INTO sessions (
                user_id,
                token_hash,
                expires_at
            )
            VALUES (?, ?, ?)
        """, (

            user["id"],

            hash_session_token(token),

            get_session_expiry()

        ))


        # ==================================
        # SUCCESSFUL LOGIN AUDIT
        # ==================================

        record_audit_log(

            action="LOGIN",

            status="success",

            user={
                "id": user["id"],
                "username": user["username"],
                "role": user["role"]
            },

            details="User authenticated successfully",

            conn=conn

        )

        conn.commit()


        # ==================================
        # SESSION COOKIE
        # ==================================

        response.set_cookie(

            key=COOKIE_NAME,

            value=token,

            httponly=True,

            secure=False,

            samesite="strict",

            max_age=SESSION_DURATION,

            path="/"

        )


        return {

            "status": "success",

            "user": {

                "id": user["id"],

                "username": user["username"],

                "full_name": user["full_name"],

                "role": user["role"]

            }

        }


    except Exception:

        conn.rollback()

        raise


    finally:

        conn.close()


# ==========================================
# SESSION VERIFICATION API
# ==========================================

@router.get("/me")
def get_current_user(request: Request):

    token = request.cookies.get(COOKIE_NAME)


    # ==================================
    # MISSING SESSION
    # ==================================

    if not token:

        log_unauthenticated_access(request)

        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )


    conn = get_connection()

    try:

        user = conn.execute("""
            SELECT
                u.id,
                u.username,
                u.full_name,
                u.role

            FROM sessions s

            JOIN users u
                ON s.user_id = u.id

            WHERE s.token_hash = ?

            AND s.expires_at > ?

            AND u.is_active = 1

        """, (

            hash_session_token(token),

            int(time.time())

        )).fetchone()


    finally:

        conn.close()


    # ==================================
    # INVALID OR EXPIRED SESSION
    # ==================================

    if not user:

        log_unauthenticated_access(request)

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session"
        )


    # ==================================
    # VALID AUTHENTICATED SESSION
    # ==================================

    return {

        "status": "success",

        "user": dict(user)

    }


# ==========================================
# LOGOUT API
# ==========================================

@router.post("/logout")
def logout(request: Request, response: Response):

    token = request.cookies.get(COOKIE_NAME)

    if token:

        conn = get_connection()

        try:

            token_hash = hash_session_token(token)


            # IDENTIFY AUTHENTICATED USER

            user = conn.execute("""
                SELECT
                    u.id,
                    u.username,
                    u.full_name,
                    u.role

                FROM sessions s

                JOIN users u
                    ON s.user_id = u.id

                WHERE s.token_hash = ?

                AND s.expires_at > ?

                AND u.is_active = 1

            """, (

                token_hash,

                int(time.time())

            )).fetchone()


            # REMOVE SESSION

            cursor = conn.execute("""
                DELETE FROM sessions
                WHERE token_hash = ?
            """, (token_hash,))


            # RECORD SUCCESSFUL LOGOUT

            if user and cursor.rowcount > 0:

                record_audit_log(

                    action="LOGOUT",

                    status="success",

                    user=dict(user),

                    details="User session terminated successfully",

                    conn=conn

                )


            conn.commit()


        except Exception:

            conn.rollback()

            raise


        finally:

            conn.close()


    # REMOVE SESSION COOKIE

    response.delete_cookie(

        key=COOKIE_NAME,

        path="/"

    )


    return {

        "status": "success",

        "message": "Logged out successfully"

    }