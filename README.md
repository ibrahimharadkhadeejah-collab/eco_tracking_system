# Eco Tracking System

Eco Tracking System is a waste pickup management app for residents, collectors, and admin staff. The current backend runs on FastAPI with PostgreSQL, and it serves the static web frontend from the same app.

## Features

- Resident registration and login
- Pickup request submission with optional photos
- Waste collection schedules by zone
- Schedule exception management
- Missed pickup reporting
- Admin dashboard and analytics
- Weather alerts and reminder notifications

## Project Structure

```text
EcoTrackingSystem/
|-- backend/
|   |-- main.py
|   |-- auth.py
|   |-- db.py
|   |-- models.py
|   |-- schemas.py
|   |-- requirements.txt
|   |-- controllers/
|   |-- services/
|   |-- tests/
|   |-- database/
|   |-- docs/
|   |-- public/
|   `-- legacy_node/
|-- frontend/
|   `-- eco_tracking_app/
|-- .env
|-- .env.example
`-- README.md
```

## Run the FastAPI App

1. Install Python dependencies:

```bash
pip install -r backend/requirements.txt
```

2. Make sure PostgreSQL is running and your project root `.env` contains `DATABASE_URL`.

3. Start the backend from the project root:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 3000
```

4. Open:

- App: `http://localhost:3000`
- Health check: `http://localhost:3000/api/health`
- Swagger UI: `http://localhost:3000/docs`

## Milestone 2 Notes

- Framework: FastAPI
- Models: SQLAlchemy models in `backend/models.py`
- Views/Schemas: Pydantic models in `backend/schemas.py`
- Controllers: FastAPI route modules in `backend/controllers/`
- Database: PostgreSQL in normal use, SQLite in the smoke test
- Test script: `python backend/tests/smoke_test.py`

## Database Files

- [schema.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/schema.sql:1)
- [seed.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/seed.sql:1)
- [upgrade-auth-schedules.sql](/c:/Users/lenov/EcoTrackingSystem/backend/database/upgrade-auth-schedules.sql:1)

## More Docs

- [Backend README](/c:/Users/lenov/EcoTrackingSystem/backend/README.md)
- [Backend setup guide](/c:/Users/lenov/EcoTrackingSystem/backend/docs/backend-setup.md)

## Run Locally (Development)

Use these exact commands on Windows PowerShell to run the backend and frontend used during development.

- Create and activate a Windows virtual environment (optional but recommended):

```powershell
python -m venv .venv-win
& '.\.venv-win\Scripts\Activate.ps1'
```

- Install backend dependencies and start the FastAPI server:

```powershell
python -m pip install -r backend/requirements.txt
& '.\.venv-win\Scripts\python.exe' -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 3000
```

- Serve the Flutter frontend in a browser (no Developer Mode required):

```powershell
cd frontend\eco_tracking_app
flutter pub get
flutter run -d web-server --web-hostname localhost --web-port 8080
# then open http://localhost:8080 in your browser
```

- If the web frontend still cannot connect, make sure `CORS_ORIGINS` includes the web host (default includes `http://localhost:8080` in `.env`).

- Optional: Run Flutter desktop (Windows) — requires Developer Mode / symlink support in Windows:

```powershell
# Enable Developer Mode in Windows Settings (Privacy & security → For developers)
cd frontend\eco_tracking_app
flutter run -d windows
```

If you want, I can add a short script to automate these steps.
