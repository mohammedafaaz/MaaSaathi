# MaaSaathi Backend API

The backend is a FastAPI application using SQLite by default. All paths are relative to the API base URL.

## Authentication

### `GET /api/auth/me`
- Authentication: signed-in session cookie
- Response: `AuthUser`
- Errors: `401` unauthenticated, `403` inactive/pending staff

### `POST /api/auth/staff/login`
- Authentication: none
- Request: `{ "email": string, "password": string }`
- Response: `{ "signed_in": true }`
- Errors: `401` invalid credentials, `403` non-staff/inactive account, `422` invalid input
- Sets an HttpOnly MaaSaathi session cookie.

### `POST /api/auth/logout`
- Authentication: none
- Response: `{ "signed_out": true }`

### `GET /api/auth/google/start`
- Authentication: none
- Response: no success response in the current implementation
- Errors: `501` when Google OAuth is not configured

## Mother care

### `GET /api/mothers/profile`
- Authentication: mother role
- Response: `MotherProfile`
- Errors: `401`, `403`, `404`

### `POST /api/mothers/profile`
- Authentication: mother role
- Request: `name`, `age`, `preferred_language`, `delivery_date`, `contact_method`, consent flags
- Response: `MotherProfile`
- Errors: `401`, `403`, `422`

### `GET /api/recovery/timeline`
- Authentication: mother role
- Response: follow-up-derived recovery timeline entries

### `POST /api/calls/schedule`
- Authentication: mother role
- Request: `{ "scheduled_for": ISO-8601 string, "language": "en" | "kn" }`
- Response: check-in record
- Errors: `401`, `403`, `422`

### `GET /api/calls/schedule`
- Authentication: mother role
- Response: check-in record array

## ASHA/worker mothers

All worker mother endpoints require an approved `worker` session.

### `POST /api/worker/mothers`
- Request: `name`, `age`, `language`, `delivery_date`
- Response: worker mother record with follow-ups
- Errors: `401`, `403`, `409`, `422`

### `GET /api/worker/mothers`
- Response: worker-associated mother record array

### `GET /api/worker/mothers/{mother_id}`
- Response: one worker-associated mother record
- Errors: `404`

### `POST /api/worker/mothers/{mother_id}/followups`
- Request: `{ "due_date": date, "note": string }`
- Response: follow-up record
- Errors: `404`, `422`

### `PATCH /api/worker/mothers/{mother_id}/followups/{followup_id}`
- Request: `{ "status": "pending" | "completed" }`
- Response: updated follow-up record
- Errors: `404`, `422`

## JoinCare applications

### `POST /api/professionals/applications`
- Authentication: none
- Request: professional role, area, availability, consent, full name, email, organisation, registration body, registration number
- Response: `{ "id": string, "status": "PENDING_REVIEW", "demo_only": false }`
- Errors: `422`
- Re-submission by the same email returns the existing application.

### `GET /api/admin/staff/applications?status=PENDING_REVIEW|APPROVED|REJECTED|ALL`
- Authentication: admin or auditor
- Response: staff application array
- Errors: `401`, `403`, `422`

### `POST /api/admin/staff/applications/{application_id}/approve`
- Authentication: admin
- Request: `{ "reason": string }`
- Response: status, staff account ID, and invitation URL
- Errors: `401`, `403`, `404`, `409`, `422`

### `POST /api/admin/staff/applications/{application_id}/reject`
- Authentication: admin
- Request: `{ "reason": string }`
- Response: `{ "status": "REJECTED" }`
- Errors: `401`, `403`, `404`, `409`, `422`

## Health and capabilities

- `GET /api/health`
- `GET /api/capabilities`

Both report backend availability/configuration status and do not expose secrets.

## AI conversation

### `POST /api/ai/conversation`
- Authentication: authenticated mother session with `ai_consent` enabled on the mother profile
- Request:

  ```json
  {
    "message": "What general recovery steps can I discuss with my clinician?",
    "context": [
      { "role": "user", "content": "Earlier question" },
      { "role": "assistant", "content": "Earlier response" }
    ]
  }
  ```

- `message`: 1–2,000 characters, not blank
- `context`: optional; up to 8 recent `user`/`assistant` turns, 2,000 characters each; total conversation text is capped at 10,000 characters
- Request body: capped at `OLLAMA_MAX_REQUEST_BYTES` (default 16 KiB, configurable up to 64 KiB)
- Response: `{ "response": string, "disclaimer": string, "emergency": boolean }`
- Errors: `401` unauthenticated, `403` wrong role or AI consent missing, `413` body too large, `422` invalid input, `502` invalid model response, `503` Ollama unavailable/model missing, `504` model timeout
- Messages and context are sent to the configured Ollama service for this request only; MaaSaathi does not persist conversation content.
- Emergency indicators produce a fixed escalation response without calling Ollama. Medication/dosage and diagnosis requests receive a safe referral response.

Ollama is private to the backend. Configure `OLLAMA_BASE_URL` (default `http://127.0.0.1:11434`), `OLLAMA_MODEL` (default `llama3.2`), and `OLLAMA_TIMEOUT_SECONDS` in the backend environment. The frontend calls only the MaaSaathi API.

All model responses include a general-information disclaimer. The AI is not a medical authority and must not diagnose, prescribe, or provide dosage instructions. Safety filters reduce risk but do not replace clinician review or emergency services.
