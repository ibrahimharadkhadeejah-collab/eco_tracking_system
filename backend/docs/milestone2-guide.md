# Milestone 2 Guide

## Project Overview

This project is the backend for the **Eco Tracking System**, a waste pickup management platform for residents, collectors, and administrators.

For Milestone 2, the backend was implemented using **FastAPI** and follows a simple **MVC-style architecture**:

- **Models**: SQLAlchemy ORM models for database structure
- **Views / Schemas**: Pydantic models for request and response validation
- **Controllers / Routes**: FastAPI route modules that process requests and coordinate application flow

The system supports CRUD operations for the main entities and is connected to a PostgreSQL database.

## Technology Stack

- **Framework**: FastAPI
- **ORM**: SQLAlchemy
- **Validation**: Pydantic
- **Database**: PostgreSQL
- **Hosted Database Option**: Neon PostgreSQL
- **Documentation**: Swagger UI and OpenAPI via FastAPI

## MVC Structure

### Models

The database models are defined in [models.py](/c:/Users/lenov/EcoTrackingSystem/backend/models.py:1).

Main entities include:

- `User`
- `WasteType`
- `CollectionSchedule`
- `PickupRequest`
- `ScheduleException`
- `MissedPickupReport`
- `Notification`
- `Truck`
- `TruckAssignment`
- `Announcement`
- `WeatherAlert`

These models define the table structure, column types, relationships, and constraints used by the system.

### Views / Schemas

The request and response schemas are defined in [schemas.py](/c:/Users/lenov/EcoTrackingSystem/backend/schemas.py:1).

Examples:

- `UserRegisterRequest`
- `UserLoginRequest`
- `PickupRequestCreateRequest`
- `ScheduleCreateRequest`
- `ScheduleExceptionCreateRequest`
- `MissedPickupReportCreateRequest`
- `DashboardPayload`

These schemas provide:

- input validation
- typed request bodies
- consistent API responses
- safer data exchange between client and backend

### Controllers / Routes

The API controllers are grouped by feature inside [controllers](/c:/Users/lenov/EcoTrackingSystem/backend/controllers).

Main route modules:

- [auth_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/auth_controller.py)
- [dashboard_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/dashboard_controller.py)
- [requests_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/requests_controller.py)
- [schedules_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/schedules_controller.py)
- [schedule_exceptions_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/schedule_exceptions_controller.py)
- [missed_pickups_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/missed_pickups_controller.py)
- [misc_controller.py](/c:/Users/lenov/EcoTrackingSystem/backend/controllers/misc_controller.py)

These controllers handle:

- receiving requests
- validating input using schemas
- reading and writing database data through models
- returning structured responses
- enforcing authentication and admin-only access where needed

## Core Features Implemented

### 1. Authentication

Implemented endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

The system uses session-based authentication with cookies.

### 2. Pickup Requests

CRUD-related endpoints:

- `GET /api/requests`
- `GET /api/requests/me`
- `GET /api/requests/{request_id}`
- `POST /api/requests`
- `PATCH /api/requests/{request_id}`
- `PATCH /api/requests/{request_id}/status`
- `DELETE /api/requests/{request_id}`

This module allows residents to create and manage pickup requests and allows admins to monitor and update request status.

### 3. Schedules

CRUD-related endpoints:

- `GET /api/schedules`
- `GET /api/schedules/{schedule_id}`
- `POST /api/schedules`
- `PATCH /api/schedules/{schedule_id}`
- `DELETE /api/schedules/{schedule_id}`

This module supports scheduling waste collection by zone and waste type.

### 4. Schedule Exceptions

CRUD-related endpoints:

- `GET /api/schedule-exceptions`
- `GET /api/schedule-exceptions/{exception_id}`
- `POST /api/schedule-exceptions`
- `PATCH /api/schedule-exceptions/{exception_id}`
- `DELETE /api/schedule-exceptions/{exception_id}`

This is used for holidays, delays, and special collection adjustments.

### 5. Missed Pickup Reports

CRUD-related endpoints:

- `GET /api/missed-pickups`
- `GET /api/missed-pickups/{report_id}`
- `POST /api/missed-pickups`
- `PATCH /api/missed-pickups/{report_id}/status`
- `DELETE /api/missed-pickups/{report_id}`

Residents can submit reports, while admins can review and update them.

### 6. Additional Features

- dashboard analytics
- weather alerts
- waste type lookup
- truck assignments
- announcements
- static frontend served by FastAPI

## Validation and Error Handling

Validation is handled through Pydantic schemas.

Examples of protected validations:

- required fields for registration and CRUD operations
- email validation on resident registration
- allowed status values for pickup requests and missed pickup reports
- time and date format checking
- 404 errors for missing records
- 403 errors for unauthorized access
- 401 errors for unauthenticated access

FastAPI automatically returns structured validation errors when input is invalid.

## Database Connection

The backend database configuration is handled in [db.py](/c:/Users/lenov/EcoTrackingSystem/backend/db.py:1).

The backend reads the connection string from the root `.env` file through `DATABASE_URL`.

Example supported connections:

- Local PostgreSQL
- Neon PostgreSQL

Current setup can run against Neon using a PostgreSQL connection string with SSL enabled.

## Swagger Documentation

FastAPI automatically generates interactive API documentation.

Available endpoints:

- `http://localhost:3000/docs`
- `http://localhost:3000/redoc`
- `http://localhost:3000/openapi.json`

This satisfies the Milestone 2 requirement for automatic endpoint documentation.

## How To Run

From the project root:

```bash
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 3000
```

Then open:

- `http://localhost:3000`
- `http://localhost:3000/docs`

## How To Verify

### Option 1: Swagger UI

Open `http://localhost:3000/docs` and test the available endpoints interactively.

### Option 2: Smoke Test

Run:

```bash
python backend/tests/smoke_test.py
```

This script performs a quick functional test of the main API flow and confirms that key endpoints are working.

## Deliverables Summary

This project includes the following Milestone 2 deliverables:

- FastAPI backend source code
- SQLAlchemy data models
- Pydantic request/response schemas
- controller-based route organization
- PostgreSQL / Neon database connectivity
- CRUD operations for major entities
- input validation and error handling
- automatic Swagger documentation
- updated README and setup instructions
- test script for verification

## Conclusion

The backend satisfies the Milestone 2 requirements by using FastAPI with a structured MVC-style organization, database integration, validated schemas, CRUD functionality, and built-in API documentation.
