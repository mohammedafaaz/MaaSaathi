import os
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from .ai_safety import (
    RESPONSE_DISCLAIMER,
    safety_response,
    sanitize_model_response,
)
from .ai_service import (
    OllamaInvalidResponse,
    OllamaTimedOut,
    OllamaUnavailable,
    generate_response,
)
from .auth import require_roles
from .database import get_db
from .models import MotherProfile, User


try:
    MAX_REQUEST_BYTES = max(1_024, min(int(os.getenv("OLLAMA_MAX_REQUEST_BYTES", "16384")), 65_536))
except ValueError:
    MAX_REQUEST_BYTES = 16 * 1024
MAX_CONTEXT_MESSAGES = 8
MAX_CONTEXT_CHARACTERS = 10_000
MAX_RESPONSE_CHARACTERS = 4_000

router = APIRouter(prefix="/api/ai", tags=["AI conversation"])


class ConversationTurn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2_000)

    @model_validator(mode="after")
    def content_not_blank(self):
        if not self.content.strip():
            raise ValueError("Conversation content cannot be blank")
        return self


class ConversationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=2_000)
    context: list[ConversationTurn] = Field(default_factory=list, max_length=MAX_CONTEXT_MESSAGES)

    @model_validator(mode="after")
    def validate_conversation(self):
        if not self.message.strip():
            raise ValueError("Message cannot be blank")
        total = len(self.message) + sum(len(turn.content) for turn in self.context)
        if total > MAX_CONTEXT_CHARACTERS:
            raise ValueError(f"Conversation context cannot exceed {MAX_CONTEXT_CHARACTERS} characters")
        return self


class ConversationResponse(BaseModel):
    response: str
    disclaimer: str = RESPONSE_DISCLAIMER
    emergency: bool = False


@router.post("/conversation", response_model=ConversationResponse)
async def conversation(
    payload: ConversationRequest,
    request: Request,
    user: Annotated[User, Depends(require_roles("mother"))],
    db: Annotated[Session, Depends(get_db)],
):
    profile = db.scalar(select(MotherProfile).where(MotherProfile.user_id == user.id))
    if not profile or not profile.ai_consent:
        raise HTTPException(status_code=403, detail="AI conversation consent is required")

    safe_reply = safety_response(payload.message)
    if safe_reply:
        answer, emergency = safe_reply
        return ConversationResponse(response=answer, emergency=emergency)

    context = [{"role": turn.role, "content": turn.content} for turn in payload.context]
    try:
        answer = await generate_response(payload.message, context)
        answer = sanitize_model_response(answer)
    except OllamaTimedOut:
        raise HTTPException(status_code=504, detail="The AI service timed out. Please try again.") from None
    except OllamaUnavailable:
        raise HTTPException(status_code=503, detail="The AI service is unavailable. Please try again later.") from None
    except (OllamaInvalidResponse, ValueError):
        raise HTTPException(status_code=502, detail="The AI service returned an invalid response.") from None

    if len(answer) > MAX_RESPONSE_CHARACTERS:
        answer = answer[: MAX_RESPONSE_CHARACTERS - 1].rsplit(" ", 1)[0].rstrip() + "…"
    return ConversationResponse(response=answer)
