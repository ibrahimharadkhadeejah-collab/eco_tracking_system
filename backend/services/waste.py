from typing import List

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models import WasteType


def resolve_waste_type_id(session: Session, waste_type_name: str) -> int:
    waste_type = session.scalar(
        select(WasteType).where(func.lower(WasteType.name) == waste_type_name.lower())
    )
    if not waste_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selected waste type was not found.",
        )
    return waste_type.id


def resolve_waste_type_ids(session: Session, waste_type_names: List[str]) -> List[int]:
    if not waste_type_names:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one waste type is required.",
        )

    cleaned = [name.strip() for name in waste_type_names if name and name.strip()]
    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one waste type is required.",
        )

    types = session.execute(
        select(WasteType).where(
            func.lower(WasteType.name).in_([name.lower() for name in cleaned])
        )
    ).scalars().all()
    if len(types) != len(cleaned):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="One or more selected waste types do not exist.",
        )
    return [wt.id for wt in types]
