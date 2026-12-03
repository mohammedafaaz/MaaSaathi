import os
import uuid
from contextlib import asynccontextmanager
from datetime import date, datetime

from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .auth import COOKIE_NAME, hash_password, require_roles, require_session_user, require_user, set_session_cookie, verify_password
from .database import Base, engine, ensure_user_phone_column, get_db
from .models import (
    AccountType,
    ApplicationStatus,
    FollowUp,
    FollowUpStatus,
    MotherProfile,
    ProfessionalApplication,
    StaffRole,
    StaffStatus,
    User,
    WorkerMother,
)
from .schemas import (
    ApplicationDecisionInput,
    CheckinInput,
    FollowUpInput,
    FollowUpStatusInput,
    LoginInput,
    MotherProfileInput,
    MotherRegistrationInput,
    ProfessionalApplicationInput,
    StaffLoginInput,
    WorkerMotherInput,
)
from .ai_api import MAX_REQUEST_BYTES, router as ai_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_user_phone_column()
    db = next(get_db())
    try:
        admin_email = os.getenv("MAASAATHI_INITIAL_ADMIN_EMAIL")
        admin_password = os.getenv("MAASAATHI_INITIAL_ADMIN_PASSWORD")
        if admin_email and admin_password:
            existing = db.scalar(select(User).where(User.email == admin_email.lower()))
            if not existing:
                db.add(User(
                    email=admin_email.strip().lower(),
                    name="Administrator",
                    password_hash=hash_password(admin_password),
                    account_type=AccountType.staff,
                    role="admin",
                    staff_role=StaffRole.admin,
                    staff_status=StaffStatus.approved,
                ))
                db.commit()
    finally:
        db.close()
    yield


app = FastAPI(title="MaaSaathi API", version="0.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("MAASAATHI_CORS_ORIGINS", "http://127.0.0.1:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(ai_router)


@app.middleware("http")
async def limit_ai_request_size(request: Request, call_next):
    if request.url.path == "/api/ai/conversation":
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > MAX_REQUEST_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "Conversation request exceeds the configured size limit"},
                    )
            except ValueError:
                return JSONResponse(status_code=400, content={"detail": "Invalid Content-Length header"})
    return await call_next(request)


def permissions_for(user: User) -> list[str]:
    if user.role == "mother":
        return ["mother.profile", "mother.reports", "mother.voice"]
    if user.role == "worker":
        return ["case.read.assigned", "enrolment.create", "mother.register", "followup.manage"]
    if user.role == "admin":
        return ["staff.manage", "staff.applications.review", "audit.read", "case.read.all"]
    if user.role == "auditor":
        return ["audit.read"]
    return []


def auth_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "account_type": user.account_type.value,
        "staff_role": user.staff_role.value if user.staff_role else None,
        "staff_status": user.staff_status.value if user.staff_status else None,
        "identity_assurance_required": user.identity_assurance_required,
        "permissions": permissions_for(user),
        "data_mode": "real",
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "demo_only": False,
        "data_mode": "real",
        "llm_configured": bool(os.getenv("MAASAATHI_LLM_CONFIGURED")),
        "llm_live_verified": False,
        "browser_speech_support": "managed_by_browser",
    }


@app.get("/api/capabilities")
def capabilities():
    return {
        "data_mode": "real",
        "ollama_model": os.getenv("OLLAMA_MODEL") or os.getenv("MAASAATHI_OLLAMA_MODEL", "llama3.2"),
        "ollama_available": False,
        "sarvam_configured": bool(os.getenv("MAASAATHI_SARVAM_API_KEY")),
        "report_encryption_configured": bool(os.getenv("MAASAATHI_REPORT_ENCRYPTION_KEY")),
    }


@app.get("/api/auth/me")
def me(user: User = Depends(require_session_user)):
    return auth_user(user)


@app.post("/api/auth/staff/login")
def staff_login(payload: StaffLoginInput, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.strip().lower()))
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.account_type != AccountType.staff:
        raise HTTPException(status_code=403, detail="This account is not a staff account")
    if user.staff_status in {StaffStatus.suspended, StaffStatus.revoked}:
        raise HTTPException(status_code=403, detail="Staff account is not active")

    set_session_cookie(response, user.id, payload.remember_me)
    return {"signed_in": True}


@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register_mother(payload: MotherRegistrationInput, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == payload.email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(
        email=payload.email,
        name=payload.name,
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        account_type=AccountType.mother,
        role="mother",
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    return {"registered": True}


@app.post("/api/auth/login")
def login(payload: LoginInput, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.account_type == AccountType.staff:
        if user.staff_status in {StaffStatus.suspended, StaffStatus.revoked}:
            raise HTTPException(status_code=403, detail="Staff account is not active")
    set_session_cookie(response, user.id, payload.remember_me)
    return {"signed_in": True}


@app.post("/api/auth/logout")
def logout(response: Response):
    response.delete_cookie(
        COOKIE_NAME,
        httponly=True,
        samesite="lax",
        secure=os.getenv("MAASAATHI_COOKIE_SECURE", "false").lower() == "true",
        path="/",
    )
    return {"signed_out": True}


@app.get("/api/auth/google/start")
def google_start():
    raise HTTPException(status_code=501, detail="Google OAuth is not configured in this backend")


@app.get("/api/mothers/profile")
def get_mother_profile(user: User = Depends(require_roles("mother")), db: Session = Depends(get_db)):
    profile = db.scalar(select(MotherProfile).where(MotherProfile.user_id == user.id))
    if not profile:
        raise HTTPException(status_code=404, detail="Mother profile not found")
    return mother_profile_response(profile)


@app.post("/api/mothers/profile")
def save_mother_profile(payload: MotherProfileInput, user: User = Depends(require_roles("mother")), db: Session = Depends(get_db)):
    profile = db.scalar(select(MotherProfile).where(MotherProfile.user_id == user.id))
    if not profile:
        profile = MotherProfile(user_id=user.id)
        db.add(profile)
    profile.name = payload.name
    profile.age = payload.age
    profile.preferred_language = payload.preferred_language
    profile.delivery_date = payload.delivery_date.isoformat()
    profile.contact_method = payload.contact_method
    profile.ai_consent = payload.ai_consent
    profile.report_consent = payload.report_consent
    profile.professional_consent = payload.professional_consent
    profile.not_safe_to_talk_now = payload.not_safe_to_talk_now
    user.name = payload.name
    db.commit()
    db.refresh(profile)
    return mother_profile_response(profile)


def mother_profile_response(profile: MotherProfile) -> dict:
    return {
        "id": profile.id,
        "name": profile.name,
        "age": profile.age,
        "preferredLanguage": profile.preferred_language,
        "deliveryDate": profile.delivery_date,
        "contactMethod": profile.contact_method,
        "consent": {
            "storeReports": profile.report_consent,
            "aiContact": profile.ai_consent,
            "professionalSharing": profile.professional_consent,
        },
        "demo_only": False,
    }


@app.get("/api/recovery/timeline")
def recovery_timeline(user: User = Depends(require_roles("mother")), db: Session = Depends(get_db)):
    profile = db.scalar(select(MotherProfile).where(MotherProfile.user_id == user.id))
    if not profile:
        return []
    followups = db.scalars(select(FollowUp).where(FollowUp.mother_profile_id == profile.id).order_by(FollowUp.created_at.desc())).all()
    return [
        {
            "id": item.id,
            "occurredAt": item.created_at.isoformat(),
            "label": item.note,
            "source": "professional_verified",
            "status": "resolved" if item.status == FollowUpStatus.completed else "pending_review",
            "detail": f"Due: {item.due_date}",
        }
        for item in followups
    ]


checkins: dict[str, list[dict]] = {}


@app.post("/api/calls/schedule")
def schedule_checkin(payload: CheckinInput, user: User = Depends(require_roles("mother"))):
    try:
        scheduled = datetime.fromisoformat(payload.scheduled_for.replace("Z", "+00:00"))
    except ValueError:
        raise HTTPException(status_code=422, detail="scheduled_for must be an ISO-8601 date")
    item = {
        "id": str(uuid.uuid4()),
        "scheduledFor": scheduled.isoformat(),
        "language": payload.language,
        "status": "scheduled",
        "demo_only": False,
    }
    checkins.setdefault(user.id, []).append(item)
    return item


@app.get("/api/calls/schedule")
def list_checkins(user: User = Depends(require_roles("mother"))):
    return checkins.get(user.id, [])


@app.post("/api/health-workers/enrolments")
def assisted_enrolment(payload: dict, user: User = Depends(require_roles("worker")), db: Session = Depends(get_db)):
    reference = str(payload.get("reference", "")).strip()
    if not reference:
        raise HTTPException(status_code=422, detail="reference is required")
    language = payload.get("language")
    contact_method = payload.get("contact_method")
    consent = payload.get("consent")
    if language not in {"en", "kn"} or contact_method not in {"personal_phone", "shared_phone", "none"} or consent is not True:
        raise HTTPException(status_code=422, detail="Invalid assisted-enrolment request")
    return {"id": str(uuid.uuid4()), "status": "AWAITING_IDENTITY_VERIFICATION", "demo_only": False}


@app.post("/api/professionals/applications")
def submit_application(
    payload: ProfessionalApplicationInput,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    db: Session = Depends(get_db),
):
    existing = db.scalar(select(ProfessionalApplication).where(ProfessionalApplication.email == str(payload.email).lower()))
    if existing:
        return {"id": existing.id, "status": existing.status.value, "demo_only": False}

    role_map = {
        "Postpartum nurse": StaffRole.clinician,
        "Psychologist / counsellor": StaffRole.clinician,
        "Lactation specialist": StaffRole.lactation_professional,
        "Care coordinator": StaffRole.care_coordinator,
        "ASHA / community health worker": StaffRole.health_worker,
    }
    application = ProfessionalApplication(
        full_name=payload.full_name.strip(),
        email=str(payload.email).lower(),
        requested_role=role_map[payload.role],
        organization=payload.organization.strip(),
        service_area=payload.area.strip(),
        registration_body=payload.registration_body.strip(),
        registration_number=payload.registration_number.strip(),
        availability=payload.availability.strip(),
        consent=payload.consent,
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return {"id": application.id, "status": application.status.value, "demo_only": False}


@app.get("/api/admin/staff/applications")
def list_applications(
    status: str = "PENDING_REVIEW",
    user: User = Depends(require_roles("admin", "auditor")),
    db: Session = Depends(get_db),
):
    query = select(ProfessionalApplication)
    if status != "ALL":
        try:
            application_status = ApplicationStatus(status)
            query = query.where(ProfessionalApplication.status == application_status)
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid application status")
    rows = db.scalars(query.order_by(ProfessionalApplication.created_at.desc())).all()
    return [
        {
            "id": row.id,
            "full_name": row.full_name,
            "email": row.email,
            "requested_role": row.requested_role.value,
            "organization": row.organization,
            "service_area": row.service_area,
            "registration_body": row.registration_body,
            "registration_number": row.registration_number,
            "availability": row.availability,
            "status": row.status.value,
            "decision_reason": row.decision_reason,
            "decided_at": None,
            "created_at": row.created_at.isoformat(),
            "is_synthetic": False,
        }
        for row in rows
    ]


@app.post("/api/admin/staff/applications/{application_id}/approve")
def approve_application(
    application_id: str,
    payload: ApplicationDecisionInput,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    application = db.get(ProfessionalApplication, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.PENDING_REVIEW:
        raise HTTPException(status_code=409, detail="Application has already been decided")

    account = db.scalar(select(User).where(User.email == application.email))
    if not account:
        account = User(
            email=application.email,
            name=application.full_name,
            account_type=AccountType.staff,
            role=application.requested_role.value.replace("health_worker", "worker"),
            staff_role=application.requested_role,
            staff_status=StaffStatus.pending_review,
        )
        db.add(account)
        db.flush()
    application.status = ApplicationStatus.APPROVED
    application.decision_reason = payload.reason.strip()
    application.staff_account_id = account.id
    db.commit()
    return {
        "status": "APPROVED",
        "staff_account_id": account.id,
        "accept_url": f"/staff/accept#token={application.id}",
    }


@app.post("/api/admin/staff/applications/{application_id}/reject")
def reject_application(
    application_id: str,
    payload: ApplicationDecisionInput,
    user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    application = db.get(ProfessionalApplication, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status != ApplicationStatus.PENDING_REVIEW:
        raise HTTPException(status_code=409, detail="Application has already been decided")
    application.status = ApplicationStatus.REJECTED
    application.decision_reason = payload.reason.strip()
    db.commit()
    return {"status": "REJECTED"}


@app.post("/api/worker/mothers")
def register_worker_mother(
    payload: WorkerMotherInput,
    user: User = Depends(require_roles("worker")),
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(WorkerMother).where(
            WorkerMother.worker_id == user.id,
            WorkerMother.name == payload.name,
            WorkerMother.delivery_date == payload.delivery_date.isoformat(),
        )
    )
    if existing:
        raise HTTPException(status_code=409, detail="A matching mother record already exists")
    mother = WorkerMother(
        worker_id=user.id,
        name=payload.name,
        age=payload.age,
        language=payload.language,
        delivery_date=payload.delivery_date.isoformat(),
    )
    db.add(mother)
    db.commit()
    db.refresh(mother)
    return worker_mother_response(mother)


@app.get("/api/worker/mothers")
def list_worker_mothers(
    user: User = Depends(require_roles("worker")),
    db: Session = Depends(get_db),
):
    mothers = db.scalars(
        select(WorkerMother).where(WorkerMother.worker_id == user.id).order_by(WorkerMother.registered_at.desc())
    ).all()
    return [worker_mother_response(mother) for mother in mothers]


@app.get("/api/worker/mothers/{mother_id}")
def get_worker_mother(
    mother_id: str,
    user: User = Depends(require_roles("worker")),
    db: Session = Depends(get_db),
):
    mother = db.get(WorkerMother, mother_id)
    if not mother or mother.worker_id != user.id:
        raise HTTPException(status_code=404, detail="Mother record not found")
    return worker_mother_response(mother)


def worker_mother_response(mother: WorkerMother) -> dict:
    followups = sorted(mother.followups, key=lambda item: item.due_date, reverse=True)
    return {
        "id": mother.id,
        "name": mother.name,
        "age": mother.age,
        "language": mother.language,
        "deliveryDate": mother.delivery_date,
        "registeredAt": mother.registered_at.isoformat(),
        "followUps": [
            {
                "id": item.id,
                "dueDate": item.due_date,
                "note": item.note,
                "status": item.status.value,
                "completedAt": item.completed_at.isoformat() if item.completed_at else None,
            }
            for item in followups
        ],
    }


@app.post("/api/worker/mothers/{mother_id}/followups")
def create_followup(
    mother_id: str,
    payload: FollowUpInput,
    user: User = Depends(require_roles("worker")),
    db: Session = Depends(get_db),
):
    mother = db.get(WorkerMother, mother_id)
    if not mother or mother.worker_id != user.id:
        raise HTTPException(status_code=404, detail="Mother record not found")
    if payload.due_date < date.today():
        raise HTTPException(status_code=422, detail="Follow-up date cannot be in the past")
    followup = FollowUp(
        worker_mother_id=mother.id,
        due_date=payload.due_date.isoformat(),
        note=payload.note,
        status=FollowUpStatus.pending,
    )
    db.add(followup)
    db.commit()
    db.refresh(followup)
    return {"id": followup.id, "dueDate": followup.due_date, "note": followup.note, "status": followup.status.value}


@app.patch("/api/worker/mothers/{mother_id}/followups/{followup_id}")
def update_followup(
    mother_id: str,
    followup_id: str,
    payload: FollowUpStatusInput,
    user: User = Depends(require_roles("worker")),
    db: Session = Depends(get_db),
):
    mother = db.get(WorkerMother, mother_id)
    if not mother or mother.worker_id != user.id:
        raise HTTPException(status_code=404, detail="Mother record not found")
    followup = db.get(FollowUp, followup_id)
    if not followup or followup.worker_mother_id != mother.id:
        raise HTTPException(status_code=404, detail="Follow-up not found")
    followup.status = FollowUpStatus(payload.status)
    followup.completed_at = datetime.utcnow() if payload.status == "completed" else None
    db.commit()
    db.refresh(followup)
    return {
        "id": followup.id,
        "dueDate": followup.due_date,
        "note": followup.note,
        "status": followup.status.value,
        "completedAt": followup.completed_at.isoformat() if followup.completed_at else None,
    }
