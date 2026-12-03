import os
import tempfile

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select


@pytest.fixture(scope="module")
def client():
    directory = tempfile.TemporaryDirectory()
    os.environ["MAASAATHI_DATABASE_URL"] = f"sqlite:///{directory.name}/test.db"
    os.environ["MAASAATHI_INITIAL_ADMIN_EMAIL"] = "admin@maasaathi.test"
    os.environ["MAASAATHI_INITIAL_ADMIN_PASSWORD"] = "test-password-long"

    from app.database import Base, engine, SessionLocal
    from app.main import app
    from app.models import AccountType, StaffRole, StaffStatus, User
    from app.auth import hash_password

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    worker = db.scalar(select(User).where(User.email == "worker@maasaathi.test"))
    if not worker:
        db.add(User(
            email="worker@maasaathi.test",
            name="Test Worker",
            password_hash=hash_password("worker-password"),
            account_type=AccountType.staff,
            role="worker",
            staff_role=StaffRole.health_worker,
            staff_status=StaffStatus.approved,
        ))
    db.commit()
    db.close()

    with TestClient(app) as test_client:
        yield test_client
    engine.dispose()
    directory.cleanup()


def staff_login(client, email, password):
    response = client.post("/api/auth/staff/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response


def test_health_and_unauthorized(client):
    assert client.get("/api/health").json()["status"] == "ok"
    assert client.get("/api/auth/me").status_code == 401


def test_invalid_staff_login(client):
    response = client.post("/api/auth/staff/login", json={"email": "nobody@maasaathi.test", "password": "wrong"})
    assert response.status_code == 401


def test_worker_mother_followup_and_authorization(client):
    staff_login(client, "worker@maasaathi.test", "worker-password")
    profile = client.post("/api/worker/mothers", json={
        "name": "Test Mother",
        "age": 24,
        "language": "kn",
        "delivery_date": "2026-11-01",
    })
    assert profile.status_code == 200
    mother = profile.json()

    followup = client.post(f"/api/worker/mothers/{mother['id']}/followups", json={
        "due_date": "2099-01-10",
        "note": "Review recovery",
    })
    assert followup.status_code == 200

    changed = client.patch(
        f"/api/worker/mothers/{mother['id']}/followups/{followup.json()['id']}",
        json={"status": "completed"},
    )
    assert changed.status_code == 200
    assert changed.json()["status"] == "completed"


def test_application_validation_persistence_and_admin_decision(client):
    payload = {
        "role": "ASHA / community health worker",
        "area": "Bengaluru",
        "availability": "Weekdays",
        "consent": True,
        "full_name": "Application Worker",
        "email": "application@maasaathi.test",
        "organization": "Health Centre",
        "registration_body": "State Board",
        "registration_number": "REG-100",
    }
    submitted = client.post("/api/professionals/applications", json=payload)
    assert submitted.status_code == 200
    application_id = submitted.json()["id"]

    duplicate = client.post("/api/professionals/applications", json=payload)
    assert duplicate.status_code == 200
    assert duplicate.json()["id"] == application_id

    invalid = client.post("/api/professionals/applications", json={**payload, "consent": False})
    assert invalid.status_code == 422

    staff_login(client, "admin@maasaathi.test", "test-password-long")
    approved = client.post(
        f"/api/admin/staff/applications/{application_id}/approve",
        json={"reason": "Credentials verified"},
    )
    assert approved.status_code == 200
    assert approved.json()["status"] == "APPROVED"

    forbidden_repeat = client.post(
        f"/api/admin/staff/applications/{application_id}/reject",
        json={"reason": "Already decided"},
    )
    assert forbidden_repeat.status_code == 409
