from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ..auth import get_db, require_admin, require_auth
from ..models import MissedPickupReport, User
from ..schemas import (
    MissedPickupReportCreateRequest,
    MissedPickupReportEnvelope,
    MissedPickupReportPayload,
    MissedPickupReportStatusUpdateRequest,
)
from ..services import serialize_missed_report

router = APIRouter(prefix="/api/missed-pickups", tags=["Missed Pickups"])


def get_report_or_404(db: Session, report_id: int) -> MissedPickupReport:
    report = db.get(MissedPickupReport, report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Missed pickup report not found.",
        )
    return report


def ensure_report_access(report: MissedPickupReport, user: User) -> None:
    if user.role == "admin":
        return
    if report.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this report.",
        )


@router.get("", response_model=List[MissedPickupReportPayload])
def get_missed_pickups(
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> List[dict]:
    query = db.query(MissedPickupReport)
    if current_user_obj.role != "admin":
        query = query.filter(MissedPickupReport.user_id == current_user_obj.id)
    reports = query.order_by(MissedPickupReport.created_at.desc()).all()
    return [serialize_missed_report(item) for item in reports]


@router.get("/{report_id}", response_model=MissedPickupReportPayload)
def get_missed_pickup(
    report_id: int,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> dict:
    report = get_report_or_404(db, report_id)
    ensure_report_access(report, current_user_obj)
    return serialize_missed_report(report)


@router.post("", response_model=MissedPickupReportEnvelope, status_code=status.HTTP_201_CREATED)
def create_missed_pickup(
    payload: MissedPickupReportCreateRequest,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> dict:
    report = MissedPickupReport(
        user_id=current_user_obj.id,
        pickup_request_id=payload.pickupRequestId,
        issue_type=payload.issueType.strip(),
        description=payload.description.strip(),
        report_date=payload.reportDate,
        status="Open",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {
        "message": "Missed pickup report submitted successfully.",
        "report": serialize_missed_report(report),
    }


@router.patch("/{report_id}/status", response_model=MissedPickupReportEnvelope)
def update_missed_pickup_status(
    report_id: int,
    payload: MissedPickupReportStatusUpdateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    if payload.status not in {"Open", "In Review", "Resolved"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid report status.",
        )
    report = get_report_or_404(db, report_id)
    report.status = payload.status
    db.add(report)
    db.commit()
    db.refresh(report)
    return {
        "message": "Missed pickup report updated successfully.",
        "report": serialize_missed_report(report),
    }


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_missed_pickup(
    report_id: int,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> Response:
    report = get_report_or_404(db, report_id)
    ensure_report_access(report, current_user_obj)
    db.delete(report)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
