import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, status
from httpx import AsyncClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from auth import get_db
from models import User
from schemas import AuthResponse, GoogleAuthRequest
from security import create_gw_token
from services import serialize_user

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

try:
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token as google_id_token

    HAS_GOOGLE_AUTH = True
except ImportError:
    HAS_GOOGLE_AUTH = False


def _verify_google_token_via_google_auth(token: str) -> dict | None:
    try:
        id_info = google_id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
        return id_info
    except ValueError:
        return None


async def _verify_google_token_via_api(token: str) -> dict | None:
    async with AsyncClient(timeout=10) as client:
        resp = await client.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": token},
        )
    if resp.status_code != 200:
        return None
    data = resp.json()
    if data.get("aud") != GOOGLE_CLIENT_ID:
        return None
    return data


async def _verify_google_token(token: str) -> dict | None:
    if HAS_GOOGLE_AUTH:
        return _verify_google_token_via_google_auth(token)
    return await _verify_google_token_via_api(token)


@router.post("/google", response_model=AuthResponse)
async def google_auth(
    payload: GoogleAuthRequest,
    db: Session = Depends(get_db),
) -> dict:
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google authentication is not configured.",
        )

    id_info = await _verify_google_token(payload.idToken)
    if id_info is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token.",
        )

    google_sub = id_info.get("sub")
    email = id_info.get("email", "").lower()
    full_name = id_info.get("name", "")

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account has no email address.",
        )

    user = db.execute(
        select(User).where(
            (func.lower(User.email) == email) | (User.google_id == google_sub)
        )
    ).scalar_one_or_none()

    if user:
        user.google_id = google_sub
        if not user.full_name and full_name:
            user.full_name = full_name
        db.commit()
        db.refresh(user)
    else:
        fallback_phone = f"google_{google_sub[-22:]}"
        user = User(
            full_name=full_name or "Google User",
            phone=fallback_phone,
            email=email,
            address="",
            zone="",
            password_hash=None,
            google_id=google_sub,
            role="resident",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_gw_token({"sub": user.id, "role": user.role})
    return {
        "message": "Google login successful.",
        "user": serialize_user(user),
        "token": token,
    }
