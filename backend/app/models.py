import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, Date, DateTime, Enum, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def uuid_string() -> str:
    return str(uuid.uuid4())


def utcnow() -> datetime:
    return datetime.utcnow()


class AccountType(str, enum.Enum):
    mother = "mother"
    staff = "staff"


class StaffRole(str, enum.Enum):
    health_worker = "health_worker"
    clinician = "clinician"
    lactation_professional = "lactation_professional"
    care_coordinator = "care_coordinator"
    admin = "admin"
    auditor = "auditor"


class StaffStatus(str, enum.Enum):
    invited = "invited"
    pending_review = "pending_review"
    approved = "approved"
    suspended = "suspended"
    revoked = "revoked"


class ApplicationStatus(str, enum.Enum):
    PENDING_REVIEW = "PENDING_REVIEW"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class FollowUpStatus(str, enum.Enum):
    pending = "pending"
    completed = "completed"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    account_type: Mapped[AccountType] = mapped_column(Enum(AccountType), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False)
    staff_role: Mapped[StaffRole | None] = mapped_column(Enum(StaffRole), nullable=True)
    staff_status: Mapped[StaffStatus | None] = mapped_column(Enum(StaffStatus), nullable=True)
    identity_assurance_required: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    mother_profile: Mapped["MotherProfile | None"] = relationship(back_populates="user", uselist=False)
    worker_mothers: Mapped[list["WorkerMother"]] = relationship(back_populates="worker")


class MotherProfile(Base):
    __tablename__ = "mother_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(5), default="en")
    delivery_date: Mapped[str | None] = mapped_column(String(10), nullable=True)
    contact_method: Mapped[str] = mapped_column(String(32), default="none")
    ai_consent: Mapped[bool] = mapped_column(Boolean, default=False)
    report_consent: Mapped[bool] = mapped_column(Boolean, default=False)
    professional_consent: Mapped[bool] = mapped_column(Boolean, default=False)
    not_safe_to_talk_now: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)

    user: Mapped[User] = relationship(back_populates="mother_profile")
    followups: Mapped[list["FollowUp"]] = relationship(back_populates="mother")


class WorkerMother(Base):
    __tablename__ = "worker_mothers"
    __table_args__ = (UniqueConstraint("worker_id", "name", "delivery_date", name="uq_worker_mother_demo"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    worker_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    age: Mapped[int] = mapped_column(Integer)
    language: Mapped[str] = mapped_column(String(5))
    delivery_date: Mapped[str] = mapped_column(String(10))
    registered_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    worker: Mapped[User] = relationship(back_populates="worker_mothers")
    followups: Mapped[list["FollowUp"]] = relationship(back_populates="worker_mother")


class FollowUp(Base):
    __tablename__ = "followups"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    mother_profile_id: Mapped[str | None] = mapped_column(ForeignKey("mother_profiles.id", ondelete="CASCADE"), nullable=True)
    worker_mother_id: Mapped[str | None] = mapped_column(ForeignKey("worker_mothers.id", ondelete="CASCADE"), nullable=True)
    due_date: Mapped[str] = mapped_column(String(10))
    note: Mapped[str] = mapped_column(Text)
    status: Mapped[FollowUpStatus] = mapped_column(Enum(FollowUpStatus), default=FollowUpStatus.pending)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    mother: Mapped["MotherProfile | None"] = relationship(back_populates="followups")
    worker_mother: Mapped["WorkerMother | None"] = relationship(back_populates="followups")


class ProfessionalApplication(Base):
    __tablename__ = "professional_applications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    full_name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254), index=True)
    requested_role: Mapped[StaffRole] = mapped_column(Enum(StaffRole))
    organization: Mapped[str] = mapped_column(String(160))
    service_area: Mapped[str] = mapped_column(String(160))
    registration_body: Mapped[str] = mapped_column(String(160))
    registration_number: Mapped[str] = mapped_column(String(160))
    availability: Mapped[str] = mapped_column(String(160), default="")
    consent: Mapped[bool] = mapped_column(Boolean, default=False)
    status: Mapped[ApplicationStatus] = mapped_column(Enum(ApplicationStatus), default=ApplicationStatus.PENDING_REVIEW)
    decision_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    staff_account_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
