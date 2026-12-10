import logging

from fastapi import Depends, HTTPException, Request

from backend.auth_routes import get_current_user
from backend.audit_service import record_audit_log


# ==========================================
# GHOSTPAPER ROLE-BASED ACCESS CONTROL
# TEAM: THE MAVERICKS
# ==========================================

ROLE_SENDER = "sender"
ROLE_RECEIVER = "receiver"
ROLE_TRUSTEE = "trustee"

logger = logging.getLogger(__name__)


# ==========================================
# UNAUTHORIZED ACCESS AUDIT LOGGING
# ==========================================

def log_access_denied(
    request: Request,
    user: dict,
    required_role: str
):

    try:

        route = request.scope.get("route")

        route_path = getattr(
            route,
            "path",
            "Protected API"
        )

        record_audit_log(

            action="UNAUTHORIZED_ACCESS",

            status="denied",

            user=user,

            resource_id=route_path,

            details=(
                f"Method: {request.method}. "
                f"Required role: {required_role}. "
                f"Current role: {user['role']}. "
                "Access denied."
            )

        )

    except Exception:

        logger.exception(
            "Unable to persist unauthorized access audit event"
        )


# ==========================================
# SENDER PERMISSION
# ==========================================

def require_sender(
    request: Request,
    session: dict = Depends(get_current_user)
):

    user = session["user"]

    if user["role"] != ROLE_SENDER:

        log_access_denied(
            request=request,
            user=user,
            required_role=ROLE_SENDER
        )

        raise HTTPException(
            status_code=403,
            detail="Access denied. Sender permission required."
        )

    return user


# ==========================================
# RECEIVER PERMISSION
# ==========================================

def require_receiver(
    request: Request,
    session: dict = Depends(get_current_user)
):

    user = session["user"]

    if user["role"] != ROLE_RECEIVER:

        log_access_denied(
            request=request,
            user=user,
            required_role=ROLE_RECEIVER
        )

        raise HTTPException(
            status_code=403,
            detail="Access denied. Receiver permission required."
        )

    return user


# ==========================================
# TRUSTEE PERMISSION
# ==========================================

def require_trustee(
    request: Request,
    session: dict = Depends(get_current_user)
):

    user = session["user"]

    if user["role"] != ROLE_TRUSTEE:

        log_access_denied(
            request=request,
            user=user,
            required_role=ROLE_TRUSTEE
        )

        raise HTTPException(
            status_code=403,
            detail="Access denied. Trustee permission required."
        )

    return user