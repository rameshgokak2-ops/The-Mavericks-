import hashlib
import secrets
import time

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError, InvalidHashError

password_hasher = PasswordHasher()

SESSION_DURATION = 3600  # 1 hour


# ==========================================
# PASSWORD HASHING
# ==========================================

def hash_password(password):
    return password_hasher.hash(password)


# ==========================================
# PASSWORD VERIFICATION
# ==========================================

def verify_password(password, stored_hash):
    try:
        return password_hasher.verify(
            stored_hash,
            password
        )

    except (VerificationError, InvalidHashError):
        return False


# ==========================================
# SESSION TOKEN GENERATION
# ==========================================

def generate_session_token():
    return secrets.token_urlsafe(32)


# ==========================================
# SESSION TOKEN HASHING
# ==========================================

def hash_session_token(token):
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


# ==========================================
# SESSION EXPIRATION
# ==========================================

def get_session_expiry():
    return int(time.time()) + SESSION_DURATION