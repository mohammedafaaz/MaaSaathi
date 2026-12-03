import os
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Response, status
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from .database import get_db
from .models import StaffStatus, User


SECRET = os.getenv("MAASAATHI_SESSION_SECRET", "development-only-change-me")
SESSION_DAYS = int(os.getenv("MAASAATHI_SESSION_DAYS", "7"))
COOKIE_NAME = "maasaathi_session"
serializer = URLSafeTimedSerializer(SECRET, salt="maasaathi-session")
password_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def hash_password(password: str) -> str:
    return password_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return password_context.verify(password, password_hash)


def create_session_token(user_id: str) -> str:
    return serializer.dumps({"sub": user_id})


def set_session_cookie(response: Response, user_id: str, remember_me: bool = False) -> None:
    options = {
        "httponly": True,
        "samesite": "lax",
        "secure": os.getenv("MAASAATHI_COOKIE_SECURE", "false").lower() == "true",
        "path": "/",
    }
    if remember_me:
        options["max_age"] = SESSION_DAYS * 24 * 60 * 60
    response.set_cookie(COOKIE_NAME, create_session_token(user_id), **options)


def read_session(request: Request) -> str | None:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        return None
    try:
        data = serializer.loads(token, max_age=SESSION_DAYS * 24 * 60 * 60)
        return str(data["sub"])
    except (BadSignature, SignatureExpired, KeyError, TypeError):
        return None


def require_session_user(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> User:
    user_id = read_session(request)
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    if user.account_type.value == "staff" and user.staff_status in {StaffStatus.suspended, StaffStatus.revoked}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Staff account is not active")
    return user


def require_user(user: Annotated[User, Depends(require_session_user)]) -> User:
    if user.account_type.value == "staff" and user.staff_status != StaffStatus.approved:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Staff account approval is required")
    return user


def require_roles(*roles: str):
    def dependency(user: Annotated[User, Depends(require_user)]) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
        return user

    return dependency
