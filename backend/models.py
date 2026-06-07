from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Time,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship

from db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=True, unique=True)
    email = Column(String(120), nullable=False, unique=True)
    address = Column(Text, nullable=False)
    zone = Column(String(80), nullable=False)
    password_hash = Column(Text, nullable=True)
    google_id = Column(String(255), nullable=True, unique=True)
    role = Column(String(20), nullable=False, default="resident")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class WasteType(Base):
    __tablename__ = "waste_types"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(80), nullable=False, unique=True)
    description = Column(Text)
    preparation_notes = Column(Text)


class CollectionSchedule(Base):
    __tablename__ = "collection_schedules"
    __table_args__ = (UniqueConstraint("zone", "day_of_week", "start_time", name="uq_zone_day_time"),)

    id = Column(Integer, primary_key=True, index=True)
    zone = Column(String(80), nullable=False)
    day_of_week = Column(String(20), nullable=False)
    start_time = Column(Time, nullable=False)
    notes = Column(Text)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    waste_types = relationship("ScheduleWasteType", back_populates="schedule")


class ScheduleException(Base):
    __tablename__ = "schedule_exceptions"

    id = Column(Integer, primary_key=True, index=True)
    zone = Column(String(80), nullable=False)
    exception_date = Column(Date, nullable=False)
    exception_type = Column(String(30), nullable=False)
    title = Column(String(150), nullable=False)
    notes = Column(Text)
    adjusted_start_time = Column(Time)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class ScheduleWasteType(Base):
    __tablename__ = "schedule_waste_types"
    __table_args__ = (UniqueConstraint("schedule_id", "waste_type_id", name="uq_schedule_waste_type"),)

    schedule_id = Column(Integer, ForeignKey("collection_schedules.id", ondelete="CASCADE"), primary_key=True)
    waste_type_id = Column(Integer, ForeignKey("waste_types.id", ondelete="CASCADE"), primary_key=True)

    schedule = relationship("CollectionSchedule", back_populates="waste_types")
    waste_type = relationship("WasteType")


class PickupRequest(Base):
    __tablename__ = "pickup_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    waste_type_id = Column(Integer, ForeignKey("waste_types.id", ondelete="CASCADE"), nullable=False)
    preferred_pickup_date = Column(Date, nullable=False)
    notes = Column(Text)
    photo_name = Column(String(160))
    photo_type = Column(String(80))
    photo_data_url = Column(Text)
    status = Column(String(20), nullable=False, default="Pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User")
    waste_type = relationship("WasteType")


class MissedPickupReport(Base):
    __tablename__ = "missed_pickup_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pickup_request_id = Column(Integer, ForeignKey("pickup_requests.id", ondelete="SET NULL"))
    issue_type = Column(String(40), nullable=False)
    description = Column(Text, nullable=False)
    report_date = Column(Date, nullable=False)
    status = Column(String(20), nullable=False, default="Open")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User")
    pickup_request = relationship("PickupRequest")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(30), nullable=False)
    is_read = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User")


class Truck(Base):
    __tablename__ = "trucks"

    id = Column(Integer, primary_key=True, index=True)
    license_plate = Column(String(20), nullable=False, unique=True)
    vehicle_type = Column(String(50), nullable=False)
    capacity_kg = Column(Integer)
    is_active = Column(Boolean, nullable=False, default=True)
    assigned_zone = Column(String(80))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class TruckAssignment(Base):
    __tablename__ = "truck_assignments"

    id = Column(Integer, primary_key=True, index=True)
    truck_id = Column(Integer, ForeignKey("trucks.id", ondelete="CASCADE"), nullable=False)
    schedule_id = Column(Integer, ForeignKey("collection_schedules.id", ondelete="CASCADE"), nullable=False)
    assigned_date = Column(Date, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    truck = relationship("Truck")
    schedule = relationship("CollectionSchedule")


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(30), nullable=False, default="General")
    target_zone = Column(String(80))
    is_active = Column(Boolean, nullable=False, default=True)
    starts_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    ends_at = Column(DateTime(timezone=True))
    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class WeatherAlert(Base):
    __tablename__ = "weather_alerts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String(20), nullable=False)
    zone = Column(String(80))
    alert_start = Column(DateTime(timezone=True), nullable=False)
    alert_end = Column(DateTime(timezone=True))
    source = Column(String(100))
    external_alert_id = Column(String(100))
    is_active = Column(Boolean, nullable=False, default=True)
    is_dismissed = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
