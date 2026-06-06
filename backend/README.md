# Eco Tracking System - Backend

FastAPI backend for the Eco Tracking System.

This version follows a simple MVC-style layout for Milestone 2:

- `models.py` for SQLAlchemy models and database structure
- `schemas.py` for Pydantic request/response validation
- `controllers/` for FastAPI route handlers
- `services/` for shared backend logic

## Prerequisites

- Python 3.10+
- PostgreSQL 12+

## Installation

1. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

2. Set up environment variables in the project root `.env` file:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/eco_tracking_system
SESSION_SECRET=change-this-session-secret
JWT_SECRET=change-this-jwt-secret
ENVIRONMENT=development
```

3. Set up the database:

```bash
psql -U postgres -f backend/database/schema.sql
psql -U postgres -f backend/database/seed.sql
```

## Running the Server

Development mode:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 3000
```

The app will be available at `http://localhost:3000`.

FastAPI documentation is available at:

- `http://localhost:3000/docs`
- `http://localhost:3000/redoc`

## Main Routes

- API health: `/api/health`
- Authentication: `/api/auth/*`
- Requests: `/api/requests/*`
- Schedules: `/api/schedules/*`
- Notifications: `/api/notifications`
- Dashboard: `/api/dashboard`
- Weather alerts: `/api/weather-alerts/active`
- Static frontend: `/`

## Project Structure

- `main.py` - FastAPI app entrypoint
- `auth.py` - cookie auth helpers and dependencies
- `db.py` - SQLAlchemy engine and session setup
- `models.py` - ORM models
- `schemas.py` - Pydantic request/response schemas
- `controllers/` - route controllers grouped by feature
- `services/` - reusable business logic and serializers
- `database/` - SQL schema and seed files
- `public/` - static frontend served by FastAPI
- `legacy_node/` - previous Express implementation kept for reference

## Test Script

Run the smoke test with:

```bash
python -B -m backend.tests.smoke_test
```

The script uses a temporary SQLite database so your professor can verify the API flow without needing your local PostgreSQL data.

## Documentation

- [backend-setup.md](./docs/backend-setup.md)
- [system-flow.md](./docs/system-flow.md)
- [milestone2-guide.md](./docs/milestone2-guide.md)
