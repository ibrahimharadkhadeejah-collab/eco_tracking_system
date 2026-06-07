from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AppSchema(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class UserPayload(AppSchema):
    id: int
    fullName: str = Field(..., alias="fullName")
    phone: str
    email: str
    address: str
    zone: str
    role: str
    createdAt: datetime = Field(..., alias="createdAt")


class AuthResponse(AppSchema):
    message: str
    user: Optional[UserPayload]
    token: Optional[str] = None


class MessageResponse(AppSchema):
    message: str


class HealthResponse(AppSchema):
    status: str
    timestamp: str


class CurrentUserResponse(AppSchema):
    user: Optional[UserPayload]


class UserRegisterRequest(AppSchema):
    fullName: str = Field(..., alias="fullName")
    phone: str
    email: EmailStr
    address: str
    zone: str
    password: str


class UserLoginRequest(AppSchema):
    email: str
    password: str


class GoogleAuthRequest(AppSchema):
    idToken: str = Field(..., alias="idToken")


class WasteTypePayload(AppSchema):
    id: int
    name: str
    description: Optional[str] = None
    preparationNotes: Optional[str] = Field(None, alias="preparationNotes")


class SchedulePayload(AppSchema):
    id: int
    zone: str
    dayOfWeek: str = Field(..., alias="dayOfWeek")
    startTime: str = Field(..., alias="startTime")
    notes: Optional[str] = None
    isActive: bool = Field(..., alias="isActive")
    wasteTypes: List[str] = Field(default_factory=list, alias="wasteTypes")


class EnrichedSchedulePayload(SchedulePayload):
    nextCollectionDate: str = Field(..., alias="nextCollectionDate")
    nextCollectionLabel: str = Field(..., alias="nextCollectionLabel")
    daysUntilCollection: int = Field(..., alias="daysUntilCollection")
    isToday: bool = Field(..., alias="isToday")


class ScheduleCreateRequest(AppSchema):
    zone: str
    dayOfWeek: str = Field(..., alias="dayOfWeek")
    startTime: str = Field(..., alias="startTime", pattern=r"^\d{2}:\d{2}$")
    notes: Optional[str] = None
    isActive: bool = Field(default=True, alias="isActive")
    wasteTypes: List[str] = Field(default_factory=list, alias="wasteTypes")


class ScheduleUpdateRequest(AppSchema):
    zone: Optional[str] = None
    dayOfWeek: Optional[str] = Field(None, alias="dayOfWeek")
    startTime: Optional[str] = Field(None, alias="startTime", pattern=r"^\d{2}:\d{2}$")
    notes: Optional[str] = None
    isActive: Optional[bool] = Field(None, alias="isActive")
    wasteTypes: Optional[List[str]] = Field(None, alias="wasteTypes")


class ScheduleExceptionPayload(AppSchema):
    id: int
    zone: str
    exceptionDate: date = Field(..., alias="exceptionDate")
    exceptionType: str = Field(..., alias="exceptionType")
    title: str
    notes: Optional[str] = None
    adjustedStartTime: Optional[str] = Field(None, alias="adjustedStartTime")
    isActive: bool = Field(..., alias="isActive")


class ScheduleExceptionCreateRequest(AppSchema):
    zone: str
    exceptionDate: date = Field(..., alias="exceptionDate")
    exceptionType: str = Field(..., alias="exceptionType")
    title: str
    notes: Optional[str] = None
    adjustedStartTime: Optional[str] = Field(
        None, alias="adjustedStartTime", pattern=r"^\d{2}:\d{2}$"
    )
    isActive: bool = Field(default=True, alias="isActive")


class ScheduleExceptionUpdateRequest(AppSchema):
    zone: Optional[str] = None
    exceptionDate: Optional[date] = Field(None, alias="exceptionDate")
    exceptionType: Optional[str] = Field(None, alias="exceptionType")
    title: Optional[str] = None
    notes: Optional[str] = None
    adjustedStartTime: Optional[str] = Field(
        None, alias="adjustedStartTime", pattern=r"^\d{2}:\d{2}$"
    )
    isActive: Optional[bool] = Field(None, alias="isActive")


class PickupRequestPayload(AppSchema):
    id: int
    userId: int = Field(..., alias="userId")
    wasteType: str = Field(..., alias="wasteType")
    pickupDate: date = Field(..., alias="pickupDate")
    name: str
    phone: str
    email: str
    address: str
    zone: str
    notes: Optional[str] = None
    photoName: Optional[str] = Field(None, alias="photoName")
    photoType: Optional[str] = Field(None, alias="photoType")
    photoDataUrl: Optional[str] = Field(None, alias="photoDataUrl")
    status: str
    createdAt: datetime = Field(..., alias="createdAt")
    updatedAt: Optional[datetime] = Field(None, alias="updatedAt")


class PickupRequestCreateRequest(AppSchema):
    name: str
    phone: str
    email: Optional[str] = None
    address: str
    zone: str
    wasteType: str = Field(..., alias="wasteType")
    pickupDate: date = Field(..., alias="pickupDate")
    notes: Optional[str] = None
    photoName: Optional[str] = Field(None, alias="photoName")
    photoType: Optional[str] = Field(None, alias="photoType")
    photoDataUrl: Optional[str] = Field(None, alias="photoDataUrl")


class PickupRequestUpdateRequest(AppSchema):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    zone: Optional[str] = None
    wasteType: Optional[str] = Field(None, alias="wasteType")
    pickupDate: Optional[date] = Field(None, alias="pickupDate")
    notes: Optional[str] = None
    photoName: Optional[str] = Field(None, alias="photoName")
    photoType: Optional[str] = Field(None, alias="photoType")
    photoDataUrl: Optional[str] = Field(None, alias="photoDataUrl")


class PickupRequestStatusUpdateRequest(AppSchema):
    status: str


class MissedPickupReportPayload(AppSchema):
    id: int
    pickupRequestId: Optional[int] = Field(None, alias="pickupRequestId")
    issueType: str = Field(..., alias="issueType")
    description: str
    reportDate: date = Field(..., alias="reportDate")
    status: str
    createdAt: datetime = Field(..., alias="createdAt")


class MissedPickupReportCreateRequest(AppSchema):
    pickupRequestId: Optional[int] = Field(None, alias="pickupRequestId")
    issueType: str = Field(..., alias="issueType")
    description: str
    reportDate: date = Field(..., alias="reportDate")


class MissedPickupReportStatusUpdateRequest(AppSchema):
    status: str


class AnnouncementPayload(AppSchema):
    id: int
    title: str
    message: str
    type: str
    targetZone: Optional[str] = Field(None, alias="targetZone")
    isActive: bool = Field(..., alias="isActive")
    startsAt: datetime = Field(..., alias="startsAt")
    endsAt: Optional[datetime] = Field(None, alias="endsAt")


class WeatherAlertPayload(AppSchema):
    id: int
    title: str
    description: str
    severity: str
    zone: Optional[str] = None
    alertStart: str = Field(..., alias="alertStart")
    alertEnd: Optional[str] = Field(None, alias="alertEnd")
    source: Optional[str] = None
    isActive: bool = Field(..., alias="isActive")


class TruckAssignmentPayload(AppSchema):
    id: int
    zone: str
    dayOfWeek: str = Field(..., alias="dayOfWeek")
    startTime: str = Field(..., alias="startTime")
    licensePlate: str = Field(..., alias="licensePlate")
    vehicleType: str = Field(..., alias="vehicleType")
    wasteTypes: List[str] = Field(default_factory=list, alias="wasteTypes")
    notes: Optional[str] = None
    status: str


class DashboardMetricPayload(AppSchema):
    zone: Optional[str] = None
    wasteType: Optional[str] = None
    count: int


class DashboardAnalyticsPayload(AppSchema):
    requestsByZone: List[DashboardMetricPayload] = Field(
        default_factory=list, alias="requestsByZone"
    )
    requestsByWasteType: List[DashboardMetricPayload] = Field(
        default_factory=list, alias="requestsByWasteType"
    )


class ResidentRequestStatusSummary(AppSchema):
    pending: int
    approved: int
    completed: int
    cancelled: int


class ResidentSummaryPayload(AppSchema):
    recentRequests: List[PickupRequestPayload] = Field(
        default_factory=list, alias="recentRequests"
    )
    requestsByStatus: ResidentRequestStatusSummary = Field(
        ..., alias="requestsByStatus"
    )
    openMissedReports: int = Field(..., alias="openMissedReports")
    recentMissedReports: List[MissedPickupReportPayload] = Field(
        default_factory=list, alias="recentMissedReports"
    )


class DashboardPayload(AppSchema):
    totalRequests: int = Field(..., alias="totalRequests")
    pendingRequests: int = Field(..., alias="pendingRequests")
    approvedRequests: int = Field(..., alias="approvedRequests")
    completedRequests: int = Field(..., alias="completedRequests")
    activeZones: int = Field(..., alias="activeZones")
    nextCollections: List[EnrichedSchedulePayload] = Field(
        default_factory=list, alias="nextCollections"
    )
    upcomingExceptions: List[ScheduleExceptionPayload] = Field(
        default_factory=list, alias="upcomingExceptions"
    )
    analytics: DashboardAnalyticsPayload = Field(default_factory=DashboardAnalyticsPayload)
    residentSummary: Optional[ResidentSummaryPayload] = Field(
        None, alias="residentSummary"
    )


class PickupRequestEnvelope(AppSchema):
    message: str
    request: PickupRequestPayload


class ScheduleEnvelope(AppSchema):
    message: str
    schedule: SchedulePayload


class ScheduleExceptionEnvelope(AppSchema):
    message: str
    exception: ScheduleExceptionPayload


class MissedPickupReportEnvelope(AppSchema):
    message: str
    report: MissedPickupReportPayload
