from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from ..auth import get_current_user, get_db
from ..models import (
    CollectionSchedule,
    MissedPickupReport,
    PickupRequest,
    ScheduleException,
    ScheduleWasteType,
    User,
    WasteType,
)
from ..schemas import DashboardPayload
from ..services import (
    enrich_schedule_payload,
    serialize_missed_report,
    serialize_request,
    serialize_schedule_exception,
)

router = APIRouter(tags=["Dashboard"])


@router.get("/api/dashboard", response_model=DashboardPayload)
def dashboard(
    current_user_obj: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    request_query = db.query(PickupRequest).options(
        joinedload(PickupRequest.user),
        joinedload(PickupRequest.waste_type),
    )
    if current_user_obj and current_user_obj.role == "resident":
        request_query = request_query.filter(PickupRequest.user_id == current_user_obj.id)
    request_rows = request_query.order_by(PickupRequest.created_at.desc()).all()

    total_requests = len(request_rows)
    pending_requests = len([item for item in request_rows if item.status == "Pending"])
    approved_requests = len([item for item in request_rows if item.status == "Approved"])
    completed_requests = len([item for item in request_rows if item.status == "Completed"])
    active_zones = (
        db.query(func.count(func.distinct(CollectionSchedule.zone)))
        .filter(CollectionSchedule.is_active == True)
        .scalar()
        or 0
    )

    schedule_query = (
        db.query(CollectionSchedule)
        .options(
            joinedload(CollectionSchedule.waste_types).joinedload(
                ScheduleWasteType.waste_type
            )
        )
        .filter(CollectionSchedule.is_active == True)
    )
    if current_user_obj and current_user_obj.role == "resident":
        schedule_query = schedule_query.filter(
            CollectionSchedule.zone == current_user_obj.zone
        )
    next_collections = sorted(
        [
            enrich_schedule_payload(schedule)
            for schedule in schedule_query.order_by(
                CollectionSchedule.zone,
                CollectionSchedule.day_of_week,
                CollectionSchedule.start_time,
            ).all()
        ],
        key=lambda item: item["nextCollectionDate"],
    )[:5]

    exceptions_query = db.query(ScheduleException).filter(
        ScheduleException.is_active == True,
        ScheduleException.exception_date >= func.current_date(),
    )
    if current_user_obj and current_user_obj.role == "resident":
        exceptions_query = exceptions_query.filter(
            ScheduleException.zone == current_user_obj.zone
        )
    upcoming_exceptions = [
        serialize_schedule_exception(item)
        for item in exceptions_query.order_by(ScheduleException.exception_date.asc())
        .limit(5)
        .all()
    ]

    analytics = {"requestsByZone": [], "requestsByWasteType": []}
    if current_user_obj is None or current_user_obj.role == "admin":
        zone_rows = (
            db.query(User.zone, func.count(PickupRequest.id).label("count"))
            .join(PickupRequest, PickupRequest.user_id == User.id)
            .group_by(User.zone)
            .all()
        )
        waste_rows = (
            db.query(WasteType.name, func.count(PickupRequest.id).label("count"))
            .join(PickupRequest, PickupRequest.waste_type_id == WasteType.id)
            .group_by(WasteType.name)
            .all()
        )
        analytics = {
            "requestsByZone": [{"zone": zone, "count": count} for zone, count in zone_rows],
            "requestsByWasteType": [
                {"wasteType": waste_type, "count": count}
                for waste_type, count in waste_rows
            ],
        }

    payload = {
        "totalRequests": total_requests,
        "pendingRequests": pending_requests,
        "approvedRequests": approved_requests,
        "completedRequests": completed_requests,
        "activeZones": active_zones,
        "nextCollections": next_collections,
        "upcomingExceptions": upcoming_exceptions,
        "analytics": analytics,
    }

    if current_user_obj and current_user_obj.role == "resident":
        missed_reports = (
            db.query(MissedPickupReport)
            .filter(MissedPickupReport.user_id == current_user_obj.id)
            .order_by(MissedPickupReport.created_at.desc())
            .all()
        )
        payload["residentSummary"] = {
            "recentRequests": [serialize_request(item) for item in request_rows[:3]],
            "requestsByStatus": {
                "pending": pending_requests,
                "approved": approved_requests,
                "completed": completed_requests,
                "cancelled": len(
                    [item for item in request_rows if item.status == "Cancelled"]
                ),
            },
            "openMissedReports": len(
                [item for item in missed_reports if item.status != "Resolved"]
            ),
            "recentMissedReports": [
                serialize_missed_report(item) for item in missed_reports[:3]
            ],
        }

    return payload
