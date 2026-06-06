# FastAPI + PostgreSQL Setup

This project now includes a backend structure for:

- resident pickup requests
- collection schedules by zone
- admin request management
- resident/admin authentication
- reminder-style notifications
- email and SMS delivery hooks
- missed pickup reporting
- schedule exceptions for holidays and delays
- request photo attachments and dashboard analytics

## Requirements

- Python 3.10 or later
- PostgreSQL 14 or later

## 1. Create the database

Create a PostgreSQL database named `eco_tracking_system`.

## 2. Run the schema

Run [schema.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/schema.sql:1) on your database.

Then run [seed.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/seed.sql:1) to add sample data.

If you already set up the older database version, run [upgrade-auth-schedules.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/upgrade-auth-schedules.sql:1) to add the auth and notification fields without resetting the whole database.

## 3. Add environment variables

Copy [.env.example](/c:/Users/lenov/EcoTrackingSystem/.env.example:1) to `.env` in the project root and update the `DATABASE_URL`.

Example:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/eco_tracking_system
SESSION_SECRET=change-this-session-secret
ENVIRONMENT=development
```

Optional notification settings:

```env
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

## 4. Install dependencies

```bash
pip install -r backend/requirements.txt
```

## 5. Run the app

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 3000
```

Open `http://localhost:3000`

## API Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/missed-pickups`
- `POST /api/missed-pickups`
- `PATCH /api/missed-pickups/{id}/status`
- `GET /api/schedule-exceptions`
- `POST /api/schedule-exceptions`
- `PATCH /api/schedule-exceptions/{id}`
- `DELETE /api/schedule-exceptions/{id}`
- `GET /api/waste-types`
- `GET /api/schedules`
- `GET /api/schedules?zone=North%20Zone`
- `POST /api/schedules`
- `PATCH /api/schedules/{id}`
- `DELETE /api/schedules/{id}`
- `GET /api/requests`
- `GET /api/requests/me`
- `POST /api/requests`
- `PATCH /api/requests/{id}/status`
- `GET /api/notifications`

## Notes

- The frontend files in `backend/public/` are served directly by FastAPI.
- Re-run the schema and seed files after this upgrade because the auth fields, photo fields, missed pickup tables, and exception tables changed.
- `backend/legacy_node/` is still available if you need the older Express reference.
