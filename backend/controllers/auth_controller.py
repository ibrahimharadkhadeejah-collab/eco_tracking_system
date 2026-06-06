from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..auth import get_current_user, get_db
from ..models import User
from ..schemas import (
    AuthResponse,
    CurrentUserResponse,
    MessageResponse,
    UserLoginRequest,
    UserRegisterRequest,
)
from ..security import create_gw_token, hash_password, verify_password
from ..services import serialize_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: UserRegisterRequest,
    db: Session = Depends(get_db),
) -> dict:
    existing_user = db.execute(
        select(User).where(func.lower(User.email) == payload.email.lower())
    ).scalar_one_or_none()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with that email already exists.",
        )

    if len(payload.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long.",
        )

    user = User(
        full_name=payload.fullName.strip(),
        phone=payload.phone.strip(),
        email=payload.email.strip().lower(),
        address=payload.address.strip(),
        zone=payload.zone.strip(),
        password_hash=hash_password(payload.password),
        role="resident",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_gw_token({"sub": user.id, "role": user.role})
    return {
        "message": "Resident account created successfully.",
        "user": serialize_user(user),
        "token": token,
    }


@router.post("/login", response_model=AuthResponse)
def login(
    payload: UserLoginRequest,
    db: Session = Depends(get_db),
) -> dict:
    user = db.execute(
        select(User).where(func.lower(User.email) == payload.email.lower())
    ).scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_gw_token({"sub": user.id, "role": user.role})
    return {
        "message": "Login successful.",
        "user": serialize_user(user),
        "token": token,
    }


@router.post("/logout", response_model=MessageResponse)
def logout() -> dict:
    return {"message": "You have been logged out."}


@router.get("/me", response_model=CurrentUserResponse)
def current_user(current_user_obj: Optional[User] = Depends(get_current_user)) -> dict:
    return {"user": serialize_user(current_user_obj) if current_user_obj else None}
