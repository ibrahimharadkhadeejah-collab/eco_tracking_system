import os
import sys
from pathlib import Path

from fastapi.testclient import TestClient


ROOT_DIR = Path(__file__).resolve().parents[2]
DB_PATH = ROOT_DIR / "backend" / "tests" / "milestone2-test.db"

if DB_PATH.exists():
    DB_PATH.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{DB_PATH.as_posix()}"
os.environ["SESSION_SECRET"] = "milestone-2-test-secret"
os.environ["JWT_SECRET"] = "milestone-2-test-jwt-secret-32bytes!"

BACKEND_DIR = ROOT_DIR / "backend"
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from db import Base, SessionLocal, engine
from main import app
from models import User, WasteType
from security import hash_password


def seed_data() -> None:
    Base.metadata.create_all(engine)
    session = SessionLocal()
    try:
        admin = User(
            full_name="Admin User",
            phone="09170000000",
            email="admin@eco.local",
            address="Admin Street",
            zone="North Zone",
            password_hash=hash_password("Admin123!"),
            role="admin",
        )
        session.add(admin)
        session.add(
            WasteType(
                name="Recyclable",
                description="Bottles, cans, and paper.",
                preparation_notes="Keep items dry.",
            )
        )
        session.commit()
    finally:
        session.close()


def assert_ok(response, expected_status=200):
    assert response.status_code == expected_status, response.text
    return response.json() if response.content else None


def auth_header(client, response):
    token = response.get("token", "")
    return {"Authorization": f"Bearer {token}"}


def main() -> None:
    try:
        seed_data()

        resident_client = TestClient(app)
        admin_client = TestClient(app)

        health = assert_ok(resident_client.get("/api/health"))
        assert health["status"] == "ok"

        register_response = assert_ok(
            resident_client.post(
                "/api/auth/register",
                json={
                    "fullName": "Maria Resident",
                    "phone": "09990000001",
                    "email": "maria@example.com",
                    "address": "Resident Street",
                    "zone": "North Zone",
                    "password": "Resident123!",
                },
            ),
            expected_status=201,
        )
        assert register_response["user"]["email"] == "maria@example.com"
        assert "token" in register_response
        resident_headers = auth_header(resident_client, register_response)

        admin_login = assert_ok(
            admin_client.post(
                "/api/auth/login",
                json={"email": "admin@eco.local", "password": "Admin123!"},
            )
        )
        assert admin_login["user"]["role"] == "admin"
        assert "token" in admin_login
        admin_headers = auth_header(admin_client, admin_login)

        schedule_response = assert_ok(
            admin_client.post(
                "/api/schedules",
                json={
                    "zone": "North Zone",
                    "dayOfWeek": "Monday",
                    "startTime": "08:00",
                    "notes": "Morning collection",
                    "isActive": True,
                    "wasteTypes": ["Recyclable"],
                },
                headers=admin_headers,
            ),
            expected_status=201,
        )
        schedule_id = schedule_response["schedule"]["id"]

        assert_ok(
            admin_client.post(
                "/api/schedule-exceptions",
                json={
                    "zone": "North Zone",
                    "exceptionDate": "2026-12-25",
                    "exceptionType": "Holiday",
                    "title": "Christmas schedule",
                    "notes": "Moved to the next day",
                    "isActive": True,
                },
                headers=admin_headers,
            ),
            expected_status=201,
        )

        request_response = assert_ok(
            resident_client.post(
                "/api/requests",
                json={
                    "name": "Maria Resident",
                    "phone": "09990000001",
                    "email": "maria@example.com",
                    "address": "Resident Street",
                    "zone": "North Zone",
                    "wasteType": "Recyclable",
                    "pickupDate": "2026-05-20",
                    "notes": "Please pick up before noon.",
                },
                headers=resident_headers,
            ),
            expected_status=201,
        )
        request_id = request_response["request"]["id"]

        resident_requests = assert_ok(
            resident_client.get("/api/requests/me", headers=resident_headers)
        )
        assert len(resident_requests) == 1

        admin_requests = assert_ok(
            admin_client.get("/api/requests", headers=admin_headers)
        )
        assert len(admin_requests) == 1

        updated_request = assert_ok(
            admin_client.patch(
                f"/api/requests/{request_id}/status",
                json={"status": "Approved"},
                headers=admin_headers,
            )
        )
        assert updated_request["request"]["status"] == "Approved"

        dashboard = assert_ok(
            resident_client.get("/api/dashboard", headers=resident_headers)
        )
        assert "residentSummary" in dashboard

        assert_ok(
            resident_client.delete(f"/api/requests/{request_id}", headers=resident_headers),
            expected_status=204,
        )
        assert_ok(
            admin_client.delete(f"/api/schedules/{schedule_id}", headers=admin_headers),
            expected_status=204,
        )

        export_resp = admin_client.get("/api/requests/export", headers=admin_headers)
        assert export_resp.status_code == 200
        assert "text/csv" in export_resp.headers.get("content-type", "")

        waste_types = assert_ok(resident_client.get("/api/waste-types"))
        assert len(waste_types) >= 1

        notifications = assert_ok(
            resident_client.get("/api/notifications", headers=resident_headers)
        )
        assert notifications is not None

        print("Smoke test passed.")
    finally:
        engine.dispose()
        try:
            DB_PATH.unlink(missing_ok=True)
        except PermissionError:
            pass


if __name__ == "__main__":
    main()
