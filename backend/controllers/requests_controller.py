from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session, joinedload

from ..auth import get_db, require_admin, require_auth
from ..models import PickupRequest, User
from ..schemas import (
    PickupRequestCreateRequest,
    PickupRequestEnvelope,
    PickupRequestPayload,
    PickupRequestStatusUpdateRequest,
    PickupRequestUpdateRequest,
)
from ..services import build_request_export, resolve_waste_type_id, serialize_request

router = APIRouter(prefix="/api/requests", tags=["Pickup Requests"])


def get_request_or_404(db: Session, request_id: int) -> PickupRequest:
    request_obj = (
        db.query(PickupRequest)
        .options(joinedload(PickupRequest.user), joinedload(PickupRequest.waste_type))
        .filter(PickupRequest.id == request_id)
        .one_or_none()
    )
    if not request_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Request not found.",
        )
    return request_obj


def ensure_request_access(request_obj: PickupRequest, user: User) -> None:
    if user.role == "admin":
        return
    if request_obj.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this request.",
        )


@router.get("", response_model=List[PickupRequestPayload])
def get_requests(
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> List[dict]:
    rows = (
        db.query(PickupRequest)
        .options(joinedload(PickupRequest.user), joinedload(PickupRequest.waste_type))
        .order_by(PickupRequest.created_at.desc())
        .all()
    )
    return [serialize_request(item) for item in rows]


@router.get("/me", response_model=List[PickupRequestPayload])
def get_my_requests(
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> List[dict]:
    rows = (
        db.query(PickupRequest)
        .options(joinedload(PickupRequest.user), joinedload(PickupRequest.waste_type))
        .filter(PickupRequest.user_id == current_user_obj.id)
        .order_by(PickupRequest.created_at.desc())
        .all()
    )
    return [serialize_request(item) for item in rows]


@router.get("/export")
def export_requests(
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(PickupRequest)
        .options(joinedload(PickupRequest.user), joinedload(PickupRequest.waste_type))
        .order_by(PickupRequest.created_at.desc())
        .all()
    )
    return build_request_export(rows)


@router.get("/{request_id}", response_model=PickupRequestPayload)
def get_request(
    request_id: int,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> dict:
    request_obj = get_request_or_404(db, request_id)
    ensure_request_access(request_obj, current_user_obj)
    return serialize_request(request_obj)


@router.post("", response_model=PickupRequestEnvelope, status_code=status.HTTP_201_CREATED)
def create_request(
    payload: PickupRequestCreateRequest,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> dict:
    if current_user_obj.role != "resident":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only resident accounts can submit pickup requests.",
        )

    waste_type_id = resolve_waste_type_id(db, payload.wasteType.strip())

    current_user_obj.full_name = payload.name.strip() or current_user_obj.full_name
    current_user_obj.phone = payload.phone.strip() or current_user_obj.phone
    current_user_obj.address = payload.address.strip() or current_user_obj.address
    current_user_obj.zone = payload.zone.strip() or current_user_obj.zone
    db.add(current_user_obj)
    db.commit()
    db.refresh(current_user_obj)

    request_record = PickupRequest(
        user_id=current_user_obj.id,
        waste_type_id=waste_type_id,
        preferred_pickup_date=payload.pickupDate,
        notes=(payload.notes or "").strip() or None,
        photo_name=(payload.photoName or "").strip() or None,
        photo_type=(payload.photoType or "").strip() or None,
        photo_data_url=(payload.photoDataUrl or "").strip() or None,
        status="Pending",
    )
    db.add(request_record)
    db.commit()

    request_obj = get_request_or_404(db, request_record.id)
    return {
        "message": "Pickup request submitted successfully.",
        "request": serialize_request(request_obj),
    }


@router.patch("/{request_id}", response_model=PickupRequestEnvelope)
def update_request(
    request_id: int,
    payload: PickupRequestUpdateRequest,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> dict:
    request_obj = get_request_or_404(db, request_id)
    ensure_request_access(request_obj, current_user_obj)

    if payload.wasteType:
        request_obj.waste_type_id = resolve_waste_type_id(db, payload.wasteType.strip())
    if payload.pickupDate:
        request_obj.preferred_pickup_date = payload.pickupDate
    if payload.notes is not None:
        request_obj.notes = payload.notes.strip() or None
    if payload.photoName is not None:
        request_obj.photo_name = payload.photoName.strip() or None
    if payload.photoType is not None:
        request_obj.photo_type = payload.photoType.strip() or None
    if payload.photoDataUrl is not None:
        request_obj.photo_data_url = payload.photoDataUrl.strip() or None

    if payload.name:
        request_obj.user.full_name = payload.name.strip()
    if payload.phone:
        request_obj.user.phone = payload.phone.strip()
    if payload.address:
        request_obj.user.address = payload.address.strip()
    if payload.zone:
        request_obj.user.zone = payload.zone.strip()

    db.add(request_obj.user)
    db.add(request_obj)
    db.commit()

    request_obj = get_request_or_404(db, request_id)
    return {"message": "Pickup request updated successfully.", "request": serialize_request(request_obj)}


@router.patch("/{request_id}/status", response_model=PickupRequestEnvelope)
def update_request_status(
    request_id: int,
    payload: PickupRequestStatusUpdateRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    if payload.status not in {"Pending", "Approved", "Completed", "Cancelled"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request status.",
        )

    request_obj = get_request_or_404(db, request_id)
    request_obj.status = payload.status
    db.add(request_obj)
    db.commit()

    request_obj = get_request_or_404(db, request_id)
    return {"message": "Pickup request updated successfully.", "request": serialize_request(request_obj)}


@router.delete("/{request_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_request(
    request_id: int,
    current_user_obj: User = Depends(require_auth),
    db: Session = Depends(get_db),
) -> Response:
    request_obj = get_request_or_404(db, request_id)
    ensure_request_access(request_obj, current_user_obj)
    db.delete(request_obj)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
