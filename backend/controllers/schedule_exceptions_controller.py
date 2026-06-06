from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..auth import get_db, require_admin
from ..models import ScheduleException, User
from ..schemas import (
    ScheduleExceptionCreateRequest,
    ScheduleExceptionEnvelope,
    ScheduleExceptionPayload,
    ScheduleExceptionUpdateRequest,
)
from ..services import serialize_schedule_exception

router = APIRouter(prefix="/api/schedule-exceptions", tags=["Schedule Exceptions"])


def get_exception_or_404(db: Session, exception_id: int) -> ScheduleException:
    exception = db.get(ScheduleException, exception_id)
    if not exception:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule exception not found.",
        )
    return exception


@router.get("", response_model=List[ScheduleExceptionPayload])
def get_schedule_exceptions(
    includeInactive: bool = False,
    zone: Optional[str] = None,
    upcoming: bool = False,
    db: Session = Depends(get_db),
) -> List[dict]:
    query = db.query(ScheduleException)
    if not includeInactive:
        query = query.filter(ScheduleException.is_active == True)
    if zone:
        query = query.filter(func.lower(ScheduleException.zone) == zone.strip().lower())
    if upcoming:
        query = query.filter(ScheduleException.exception_date >= func.current_date())
    exceptions = query.order_by(ScheduleException.exception_date.asc()).all()
    return [serialize_schedule_exception(item) for item in exceptions]


@router.get("/{exception_id}", response_model=ScheduleExceptionPayload)
def get_schedule_exception(exception_id: int, db: Session = Depends(get_db)) -> dict:
    return serialize_schedule_exception(get_exception_or_404(db, exception_id))


@router.post("", response_model=ScheduleExceptionEnvelope, status_code=status.HTTP_201_CREATED)
def create_schedule_exception(
    payload: ScheduleExceptionCreateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    if payload.adjustedStartTime:
        try:
            parsed_time = datetime.strptime(payload.adjustedStartTime.strip(), "%H:%M").time()
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid time format. Use HH:MM (24-hour format).",
            )
    else:
        parsed_time = None

    exception = ScheduleException(
        zone=payload.zone.strip(),
        exception_date=payload.exceptionDate,
        exception_type=payload.exceptionType.strip(),
        title=payload.title.strip(),
        notes=(payload.notes or "").strip() or None,
        adjusted_start_time=parsed_time,
        is_active=payload.isActive,
    )
    db.add(exception)
    db.commit()
    db.refresh(exception)
    return {
        "message": "Schedule exception created successfully.",
        "exception": serialize_schedule_exception(exception),
    }


@router.patch("/{exception_id}", response_model=ScheduleExceptionEnvelope)
def update_schedule_exception(
    exception_id: int,
    payload: ScheduleExceptionUpdateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    exception = get_exception_or_404(db, exception_id)
    if payload.zone is not None:
        exception.zone = payload.zone.strip()
    if payload.exceptionDate is not None:
        exception.exception_date = payload.exceptionDate
    if payload.exceptionType is not None:
        exception.exception_type = payload.exceptionType.strip()
    if payload.title is not None:
        exception.title = payload.title.strip()
    if payload.notes is not None:
        exception.notes = payload.notes.strip() or None
    if payload.adjustedStartTime is not None:
        try:
            exception.adjusted_start_time = (
                datetime.strptime(payload.adjustedStartTime.strip(), "%H:%M").time()
                if payload.adjustedStartTime.strip()
                else None
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid time format. Use HH:MM (24-hour format).",
            )
    if payload.isActive is not None:
        exception.is_active = payload.isActive

    db.add(exception)
    db.commit()
    db.refresh(exception)
    return {
        "message": "Schedule exception updated successfully.",
        "exception": serialize_schedule_exception(exception),
    }


@router.delete("/{exception_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule_exception(
    exception_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    exception = get_exception_or_404(db, exception_id)
    db.delete(exception)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
