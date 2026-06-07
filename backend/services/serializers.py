from datetime import datetime, timedelta, timezone
from typing import List, Optional

from models import (
    Announcement,
    CollectionSchedule,
    MissedPickupReport,
    Notification,
    PickupRequest,
    ScheduleException,
    TruckAssignment,
    User,
    WeatherAlert,
)

DAY_INDEX = {
    "Monday": 0,
    "Tuesday": 1,
    "Wednesday": 2,
    "Thursday": 3,
    "Friday": 4,
    "Saturday": 5,
    "Sunday": 6,
}


def get_next_collection_date(day_of_week: str, start_time_obj) -> datetime:
    now = datetime.now(timezone.utc)
    target_day = DAY_INDEX.get(day_of_week)
    if target_day is None:
        return now

    next_collection = now.replace(
        hour=start_time_obj.hour if start_time_obj else 6,
        minute=start_time_obj.minute if start_time_obj else 0,
        second=0,
        microsecond=0,
    )
    day_difference = (target_day - now.weekday() + 7) % 7
    next_collection = next_collection + timedelta(days=day_difference)

    if day_difference == 0 and next_collection < now:
        next_collection = next_collection + timedelta(days=7)

    return next_collection


def format_collection_label(collection_datetime: datetime) -> str:
    return collection_datetime.strftime("%b %d, %Y, %I:%M %p")


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "fullName": user.full_name,
        "phone": user.phone,
        "email": user.email,
        "address": user.address,
        "zone": user.zone,
        "role": user.role,
        "createdAt": user.created_at.isoformat() if user.created_at else None,
        "updatedAt": user.updated_at.isoformat() if user.updated_at else None,
    }


def serialize_schedule(schedule: CollectionSchedule) -> dict:
    return {
        "id": schedule.id,
        "zone": schedule.zone,
        "dayOfWeek": schedule.day_of_week,
        "startTime": schedule.start_time.strftime("%H:%M") if schedule.start_time else None,
        "notes": schedule.notes or "",
        "isActive": schedule.is_active,
        "wasteTypes": [wt.waste_type.name for wt in schedule.waste_types],
    }


def enrich_schedule_payload(schedule: CollectionSchedule) -> dict:
    payload = serialize_schedule(schedule)
    next_collection_date = get_next_collection_date(
        schedule.day_of_week,
        schedule.start_time,
    )
    days_until_collection = (next_collection_date.date() - datetime.now(timezone.utc).date()).days
    payload.update(
        {
            "nextCollectionDate": next_collection_date.isoformat(),
            "nextCollectionLabel": format_collection_label(next_collection_date),
            "daysUntilCollection": days_until_collection,
            "isToday": days_until_collection == 0,
        }
    )
    return payload


def serialize_schedule_exception(exception: ScheduleException) -> dict:
    return {
        "id": exception.id,
        "zone": exception.zone,
        "exceptionDate": exception.exception_date.isoformat() if exception.exception_date else None,
        "exceptionType": exception.exception_type,
        "title": exception.title,
        "notes": exception.notes or "",
        "adjustedStartTime": exception.adjusted_start_time.strftime("%H:%M") if exception.adjusted_start_time else None,
        "isActive": exception.is_active,
    }


def serialize_request(request_obj: PickupRequest) -> dict:
    return {
        "id": request_obj.id,
        "userId": request_obj.user_id,
        "name": request_obj.user.full_name if request_obj.user else "",
        "phone": request_obj.user.phone if request_obj.user else "",
        "email": request_obj.user.email if request_obj.user else "",
        "address": request_obj.user.address if request_obj.user else "",
        "zone": request_obj.user.zone if request_obj.user else "",
        "wasteType": request_obj.waste_type.name if request_obj.waste_type else "",
        "pickupDate": request_obj.preferred_pickup_date.isoformat() if request_obj.preferred_pickup_date else None,
        "notes": request_obj.notes or "",
        "photoName": request_obj.photo_name or "",
        "photoType": request_obj.photo_type or "",
        "photoDataUrl": request_obj.photo_data_url or "",
        "status": request_obj.status,
        "createdAt": request_obj.created_at.isoformat() if request_obj.created_at else None,
        "updatedAt": request_obj.updated_at.isoformat() if request_obj.updated_at else None,
    }


def serialize_missed_report(report: MissedPickupReport) -> dict:
    return {
        "id": report.id,
        "pickupRequestId": report.pickup_request_id,
        "issueType": report.issue_type,
        "description": report.description,
        "reportDate": report.report_date.isoformat() if report.report_date else None,
        "status": report.status,
        "createdAt": report.created_at.isoformat() if report.created_at else None,
    }


def serialize_notification(notification: Notification) -> dict:
    return {
        "id": notification.id,
        "title": notification.title,
        "message": notification.message,
        "type": notification.type,
        "isRead": notification.is_read,
        "createdAt": notification.created_at.isoformat() if notification.created_at else None,
    }


def serialize_announcement(announcement: Announcement) -> dict:
    return {
        "id": announcement.id,
        "title": announcement.title,
        "message": announcement.message,
        "type": announcement.type,
        "targetZone": announcement.target_zone,
        "isActive": announcement.is_active,
        "startsAt": announcement.starts_at.isoformat() if announcement.starts_at else None,
        "endsAt": announcement.ends_at.isoformat() if announcement.ends_at else None,
    }


def serialize_weather_alert(alert: WeatherAlert) -> dict:
    return {
        "id": alert.id,
        "title": alert.title,
        "description": alert.description,
        "severity": alert.severity,
        "zone": alert.zone,
        "alertStart": alert.alert_start.isoformat() if alert.alert_start else None,
        "alertEnd": alert.alert_end.isoformat() if alert.alert_end else None,
        "source": alert.source,
        "isActive": alert.is_active,
    }


def format_weather_notification(alert: WeatherAlert) -> dict:
    return {
        "id": f"weather-{alert.id}",
        "type": "weather",
        "severity": alert.severity,
        "title": alert.title,
        "message": alert.description,
        "zone": alert.zone,
        "alertStart": alert.alert_start.isoformat() if alert.alert_start else None,
        "alertEnd": alert.alert_end.isoformat() if alert.alert_end else None,
    }


def serialize_assignment(assignment: TruckAssignment) -> dict:
    schedule = assignment.schedule
    truck = assignment.truck
    waste_types = []
    if schedule is not None:
        waste_types = [wt.waste_type.name for wt in schedule.waste_types]

    return {
        "id": assignment.id,
        "zone": schedule.zone if schedule else truck.assigned_zone,
        "dayOfWeek": schedule.day_of_week if schedule else "",
        "startTime": schedule.start_time.strftime("%H:%M") if schedule and schedule.start_time else "",
        "licensePlate": truck.license_plate if truck else "",
        "vehicleType": truck.vehicle_type if truck else "",
        "wasteTypes": waste_types,
        "notes": schedule.notes if schedule and schedule.notes else "",
        "status": "pending" if assignment.is_active else "completed",
    }
