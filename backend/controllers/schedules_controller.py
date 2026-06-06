from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from ..auth import get_db, require_admin
from ..models import CollectionSchedule, ScheduleWasteType, User
from ..schemas import (
    EnrichedSchedulePayload,
    ScheduleCreateRequest,
    ScheduleEnvelope,
    ScheduleUpdateRequest,
)
from ..services import (
    enrich_schedule_payload,
    resolve_waste_type_ids,
    serialize_schedule,
)

router = APIRouter(prefix="/api/schedules", tags=["Schedules"])


def get_schedule_or_404(db: Session, schedule_id: int) -> CollectionSchedule:
    schedule = (
        db.query(CollectionSchedule)
        .options(
            joinedload(CollectionSchedule.waste_types).joinedload(
                ScheduleWasteType.waste_type
            )
        )
        .filter(CollectionSchedule.id == schedule_id)
        .one_or_none()
    )
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found.",
        )
    return schedule


@router.get("", response_model=List[EnrichedSchedulePayload])
def get_schedules(
    includeInactive: bool = False,
    zone: Optional[str] = None,
    db: Session = Depends(get_db),
) -> List[dict]:
    query = db.query(CollectionSchedule).options(
        joinedload(CollectionSchedule.waste_types).joinedload(
            ScheduleWasteType.waste_type
        )
    )
    if not includeInactive:
        query = query.filter(CollectionSchedule.is_active == True)
    if zone:
        query = query.filter(func.lower(CollectionSchedule.zone) == zone.strip().lower())
    schedule_rows = query.order_by(
        CollectionSchedule.zone,
        CollectionSchedule.day_of_week,
        CollectionSchedule.start_time,
    ).all()
    rows = [enrich_schedule_payload(row) for row in schedule_rows]
    return sorted(rows, key=lambda item: item["nextCollectionDate"])


@router.get("/{schedule_id}", response_model=EnrichedSchedulePayload)
def get_schedule(schedule_id: int, db: Session = Depends(get_db)) -> dict:
    return enrich_schedule_payload(get_schedule_or_404(db, schedule_id))


@router.post("", response_model=ScheduleEnvelope, status_code=status.HTTP_201_CREATED)
def create_schedule(
    payload: ScheduleCreateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    schedule = CollectionSchedule(
        zone=payload.zone.strip(),
        day_of_week=payload.dayOfWeek.strip(),
        start_time=(
            datetime.strptime(payload.startTime.strip(), "%H:%M").time()
            if payload.startTime
            else None
        ),
        notes=(payload.notes or "").strip() or None,
        is_active=payload.isActive,
    )
    db.add(schedule)
    db.commit()
    db.refresh(schedule)

    for waste_type_id in resolve_waste_type_ids(db, payload.wasteTypes):
        db.add(ScheduleWasteType(schedule_id=schedule.id, waste_type_id=waste_type_id))
    db.commit()

    schedule = get_schedule_or_404(db, schedule.id)
    return {"message": "Schedule created successfully.", "schedule": serialize_schedule(schedule)}


@router.patch("/{schedule_id}", response_model=ScheduleEnvelope)
def update_schedule(
    schedule_id: int,
    payload: ScheduleUpdateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    schedule = db.get(CollectionSchedule, schedule_id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found.",
        )

    if payload.zone is not None:
        schedule.zone = payload.zone.strip()
    if payload.dayOfWeek is not None:
        schedule.day_of_week = payload.dayOfWeek.strip()
    if payload.startTime is not None:
        try:
            schedule.start_time = datetime.strptime(payload.startTime.strip(), "%H:%M").time()
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid time format. Use HH:MM (24-hour format).",
            )
    if payload.notes is not None:
        schedule.notes = payload.notes.strip() or None
    if payload.isActive is not None:
        schedule.is_active = payload.isActive

    db.add(schedule)
    db.commit()

    if payload.wasteTypes is not None:
        db.query(ScheduleWasteType).filter(
            ScheduleWasteType.schedule_id == schedule.id
        ).delete()
        for waste_type_id in resolve_waste_type_ids(db, payload.wasteTypes):
            db.add(
                ScheduleWasteType(schedule_id=schedule.id, waste_type_id=waste_type_id)
            )
        db.commit()

    schedule = get_schedule_or_404(db, schedule.id)
    return {"message": "Schedule updated successfully.", "schedule": serialize_schedule(schedule)}


@router.delete("/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule(
    schedule_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> Response:
    schedule = db.get(CollectionSchedule, schedule_id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found.",
        )
    db.query(ScheduleWasteType).filter(
        ScheduleWasteType.schedule_id == schedule.id
    ).delete()
    db.delete(schedule)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
