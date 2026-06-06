from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..auth import get_current_user, get_db
from ..models import (
    Announcement,
    CollectionSchedule,
    Notification,
    ScheduleWasteType,
    TruckAssignment,
    User,
    WasteType,
    WeatherAlert,
)
from ..schemas import (
    AnnouncementPayload,
    HealthResponse,
    TruckAssignmentPayload,
    WasteTypePayload,
    WeatherAlertPayload,
)
from ..services import (
    enrich_schedule_payload,
    filter_weather_by_zone,
    format_weather_notification,
    serialize_announcement,
    serialize_assignment,
    serialize_notification,
    serialize_weather_alert,
)

router = APIRouter(tags=["Utility"])


@router.get("/api/health", response_model=HealthResponse)
def health_check() -> dict:
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()}


@router.get("/api/waste-types", response_model=List[WasteTypePayload], tags=["Waste Types"])
def get_waste_types(db: Session = Depends(get_db)) -> List[dict]:
    types = db.query(WasteType).order_by(WasteType.name).all()
    return [
        {
            "id": wt.id,
            "name": wt.name,
            "description": wt.description,
            "preparationNotes": wt.preparation_notes,
        }
        for wt in types
    ]


@router.get("/api/notifications", tags=["Notifications"])
def get_notifications(
    zone: Optional[str] = None,
    current_user_obj: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[dict]:
    effective_zone = zone.strip() if zone else (current_user_obj.zone if current_user_obj else None)

    schedule_query = (
        db.query(CollectionSchedule)
        .options(
            joinedload(CollectionSchedule.waste_types).joinedload(
                ScheduleWasteType.waste_type
            )
        )
        .filter(CollectionSchedule.is_active == True)
    )
    if effective_zone:
        schedule_query = schedule_query.filter(
            CollectionSchedule.zone.ilike(effective_zone)
        )
    schedule_notifications = []
    for item in [enrich_schedule_payload(schedule) for schedule in schedule_query.all()]:
        if item["daysUntilCollection"] <= 2:
            lead_text = (
                "Today"
                if item["daysUntilCollection"] == 0
                else "Tomorrow"
                if item["daysUntilCollection"] == 1
                else f"In {item['daysUntilCollection']} days"
            )
            schedule_notifications.append(
                {
                    "id": f"notify-{item['id']}",
                    "type": "schedule",
                    "title": f"{lead_text}: {item['zone']} collection",
                    "message": f"{', '.join(item['wasteTypes'])} pickup starts at {item['startTime']}. {item['notes'] or ''}".strip(),
                }
            )

    request_notifications: List[dict] = []
    if current_user_obj:
        notification_query = db.query(Notification).order_by(Notification.created_at.desc())
        if current_user_obj.role == "admin":
            request_notifications = [
                serialize_notification(item)
                for item in notification_query.limit(8).all()
            ]
        else:
            request_notifications = [
                serialize_notification(item)
                for item in notification_query.filter(
                    Notification.user_id == current_user_obj.id
                )
                .limit(8)
                .all()
            ]

    weather_query = filter_weather_by_zone(
        db.query(WeatherAlert).filter(
            WeatherAlert.is_active == True,
            WeatherAlert.is_dismissed == False,
        ),
        effective_zone,
    )
    weather_notifications = [
        format_weather_notification(item)
        for item in weather_query.order_by(WeatherAlert.alert_start.desc()).all()
    ]

    return weather_notifications + schedule_notifications + request_notifications


@router.get("/api/trucks/assignments", response_model=List[TruckAssignmentPayload], tags=["Trucks"])
def get_truck_assignments(db: Session = Depends(get_db)) -> List[dict]:
    assignments = (
        db.query(TruckAssignment)
        .options(
            joinedload(TruckAssignment.truck),
            joinedload(TruckAssignment.schedule)
            .joinedload(CollectionSchedule.waste_types)
            .joinedload(ScheduleWasteType.waste_type),
        )
        .filter(TruckAssignment.is_active == True)
        .order_by(TruckAssignment.assigned_date.desc())
        .all()
    )
    return [serialize_assignment(item) for item in assignments]


@router.get("/api/announcements", response_model=List[AnnouncementPayload], tags=["Announcements"])
def get_announcements(db: Session = Depends(get_db)) -> List[dict]:
    announcements = (
        db.query(Announcement)
        .filter(Announcement.is_active == True)
        .order_by(Announcement.starts_at.desc())
        .all()
    )
    return [serialize_announcement(item) for item in announcements]


@router.get(
    "/api/weather-alerts/active",
    response_model=List[WeatherAlertPayload],
    tags=["Weather Alerts"],
)
def get_active_weather_alerts(
    zone: Optional[str] = None,
    db: Session = Depends(get_db),
) -> List[dict]:
    query = filter_weather_by_zone(
        db.query(WeatherAlert).filter(
            WeatherAlert.is_active == True,
            WeatherAlert.is_dismissed == False,
        ),
        zone,
    )
    alerts = query.order_by(WeatherAlert.alert_start.desc()).all()
    return [serialize_weather_alert(item) for item in alerts]
