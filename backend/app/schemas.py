from datetime import date
from typing import Literal

import re

from pydantic import BaseModel, Field, field_validator


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class MotherProfileInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    age: int = Field(ge=10, le=120)
    preferred_language: Literal["en", "kn"]
    delivery_date: date
    contact_method: Literal["personal_phone", "shared_phone", "contact_person", "none"]
    ai_consent: bool = False
    report_consent: bool = False
    professional_consent: bool = False
    not_safe_to_talk_now: bool = False

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name is required")
        return value


class StaffLoginInput(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=1, max_length=512)
    remember_me: bool = False

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not EMAIL_RE.fullmatch(value):
            raise ValueError("Enter a valid email address")
        return value


class MotherRegistrationInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=254)
    phone: str = Field(min_length=7, max_length=20)
    password: str = Field(min_length=10, max_length=128)

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name is required")
        return value

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not EMAIL_RE.fullmatch(value):
            raise ValueError("Enter a valid email address")
        return value

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, value: str) -> str:
        normalized = re.sub(r"[\s().-]", "", value)
        if not re.fullmatch(r"\+?[1-9]\d{6,14}", normalized):
            raise ValueError("Enter a valid phone number")
        return normalized

    @field_validator("password")
    @classmethod
    def strong_password(cls, value: str) -> str:
        if not (
            any(char.islower() for char in value)
            and any(char.isupper() for char in value)
            and any(char.isdigit() for char in value)
            and any(not char.isalnum() for char in value)
        ):
            raise ValueError("Password must include uppercase, lowercase, number, and symbol characters")
        return value


class LoginInput(StaffLoginInput):
    pass


class ProfessionalApplicationInput(BaseModel):
    role: str
    area: str = Field(min_length=1, max_length=160)
    availability: str = Field(default="", max_length=160)
    consent: bool
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=254)
    organization: str = Field(min_length=1, max_length=160)
    registration_body: str = Field(min_length=1, max_length=160)
    registration_number: str = Field(min_length=1, max_length=160)

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not EMAIL_RE.fullmatch(value):
            raise ValueError("Enter a valid email address")
        return value

    @field_validator("role")
    @classmethod
    def supported_role(cls, value: str) -> str:
        role_map = {
            "Postpartum nurse": "clinician",
            "Psychologist / counsellor": "clinician",
            "Lactation specialist": "lactation_professional",
            "Care coordinator": "care_coordinator",
            "ASHA / community health worker": "health_worker",
        }
        if value not in role_map:
            raise ValueError("Unsupported professional role")
        return value

    @field_validator("consent")
    @classmethod
    def consent_required(cls, value: bool) -> bool:
        if not value:
            raise ValueError("Consent is required")
        return value


class WorkerMotherInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    age: int = Field(ge=10, le=120)
    language: Literal["en", "kn"]
    delivery_date: date

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name is required")
        return value


class FollowUpInput(BaseModel):
    due_date: date
    note: str = Field(min_length=1, max_length=2000)

    @field_validator("note")
    @classmethod
    def note_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Note is required")
        return value


class FollowUpStatusInput(BaseModel):
    status: Literal["pending", "completed"]


class ApplicationDecisionInput(BaseModel):
    reason: str = Field(min_length=1, max_length=1000)


class CheckinInput(BaseModel):
    scheduled_for: str
    language: Literal["en", "kn"]
