# MaaSaathi – AI-Powered Maternal Care Platform

### Every Mother Deserves Care Beyond Childbirth.

MaaSaathi is a digital maternal healthcare support platform designed to assist mothers throughout their postpartum recovery journey.

The platform aims to bridge the gap between mothers, ASHA workers and healthcare professionals through accessible technology, AI-assisted support and coordinated care.

Our goal is to make postpartum care more accessible, personalised and continuous through digital tools, AI-assisted educational support and coordinated maternal healthcare services.

---

## Problem Statement

Childbirth does not mark the end of a mother's healthcare journey. After delivery, mothers experience physical, emotional and psychological challenges that often go unnoticed due to limited awareness, inadequate follow-ups and a lack of continuous support.

Many mothers do not receive sufficient guidance or follow-up assistance during postpartum recovery.

MaaSaathi aims to address these gaps by providing a platform that connects mothers, ASHA workers and healthcare professionals while supporting mothers throughout their recovery journey.

---

## Key Features

- **Mother Dashboard:** Postpartum recovery tracking and maternal support.
- **AI Companion:** Text-based AI conversations for general postpartum educational information.
- **Voice Interaction:** Voice-based communication features.
- **Multilingual Interface:** English and Kannada language support.
- **ASHA Worker Portal:** Mother registration, follow-up scheduling and coordination.
- **JoinCare Portal:** Healthcare professional applications and care-team coordination.
- **Postpartum Care Guide:** Educational information about physical recovery, nutrition, breastfeeding and maternal mental wellness.
- **Recovery Tracking:** Monitoring postpartum recovery progress and follow-up information.
- **Care Coordination:** Connecting mothers with appropriate healthcare support.
- **User Authentication:** Email/password registration and sign-in.
- **Remember Me:** Persistent sign-in sessions when enabled.

---

## Authentication and Security

MaaSaathi uses traditional email/password authentication.

### Authentication Features

- Mother account registration.
- Email/password sign-in.
- Password validation.
- Remember Me option.
- Secure session-based authentication.
- Role-based access control.
- Role-specific navigation.
- Sign-out functionality.

### Security Implementation

- Password hashing using PBKDF2-SHA256.
- Signed session authentication.
- HttpOnly session cookies.
- Role-based authorization.
- Staff application and approval workflow.
- AI consent verification before accessing the AI Companion.

Public registration creates mother accounts only. Users cannot assign themselves administrator, auditor or privileged healthcare staff roles.

Google OAuth is not configured in the current backend. The Google sign-in option has been removed from the authentication interface.

---

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS
- Vitest
- React Testing Library

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- HTTPX
- Pydantic

### AI Integration
- Ollama
- Local Large Language Models
- REST API communication
- AI response safety handling

### Development and Testing
- Git
- GitHub
- npm
- pytest
- Vitest

---

## Project Structure

```text
MaaSaathi/
│
├── README.md
│
├── docs/
│   └── AI_MODEL_EVALUATION.md
│
├── backend/
│   ├── .env.example
│   ├── API.md
│   ├── requirements.txt
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── ai_api.py
│   │   ├── ai_service.py
│   │   └── ai_safety.py
│   │
│   └── tests/
│       └── test_api.py
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── features/
    │   │   ├── ai-companion.tsx
    │   │   ├── ai-companion.test.tsx
    │   │   ├── postpartum-guide.tsx
    │   │   ├── postpartum-guide.test.tsx
    │   │   └── worker-mothers.tsx
    │   │
    │   ├── integrations/
    │   │   └── api/
    │   │       └── services.ts
    │   │
    │   ├── lib/
    │   ├── styles/
    │   ├── App.tsx
    │   └── main.tsx
    │
    ├── package.json
    ├── package-lock.json
    └── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Python 3
- Git
- Ollama (for local AI generation)

### 1. Clone the Repository

```bash
git clone https://github.com/mohammedafaaz/MaaSaathi.git
```

Navigate into the project:

```bash
cd MaaSaathi
```

### 2. Backend Installation

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate the environment:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Start the FastAPI backend:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend will be available at:

`http://127.0.0.1:8000`

### 3. Frontend Installation

Open another terminal:

```powershell
cd MaaSaathi/frontend
```

Install dependencies:

```powershell
npm install
```

Start the frontend:

```powershell
npm run dev
```

The frontend will be available at:

`http://127.0.0.1:3000`

The Vite development configuration proxies API requests to the local FastAPI backend.

### 4. Ollama Configuration

Start Ollama and check installed models:

```powershell
ollama --version
ollama list
```

The backend supports these configuration variables:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2
OLLAMA_TIMEOUT_SECONDS=30
OLLAMA_MAX_REQUEST_BYTES=16384
```

Set `OLLAMA_MODEL` to the name of an installed model before starting the backend.

**Model evaluation note:** The locally tested `qwen2.5:3b` model did not pass the minimum language and safety evaluation. No model from the tested local installation is currently recommended for maternal-care deployment.

Refer to `docs/AI_MODEL_EVALUATION.md` for the evaluation results.

### 5. Production Build

From the frontend directory:

```powershell
npm run build
```

### 6. Automated Tests

Backend tests:

```powershell
python -m pytest backend/tests -v
```

Frontend tests:

```powershell
cd frontend
npm test
```

Refer to `backend/API.md` for API endpoint documentation and `backend/.env.example` for backend configuration options.

---

# Team Contributions

## Phase 1 – Frontend Foundation and Role-Based Dashboards

### 1. Manju – Frontend Foundation

**Contributions:**

- Created the initial README and frontend project structure.
- Established the basic interface and frontend foundation for MaaSaathi.

### 2. Shoaib – Authentication and Role-Based Navigation

**Contributions:**

- Added staff credential-based sign-in alongside the initial Google sign-in option.
- Implemented role-based redirection after successful sign-in.
- Added role-specific workspace navigation.
- Improved care-team application form validation.
- Added role-home routing test coverage.
- Updated the interface to display role-specific workspace labels.

**Files Updated:**

- `frontend/src/features/public.tsx`
- `frontend/src/lib/access.ts`
- `frontend/src/lib/access.test.ts`
- `frontend/src/components/Shells.tsx`
- `frontend/src/styles/globals.css`

**Validation:**

- Frontend production build passed.
- 25 automated tests passed.
- `git diff --check` completed without errors.

**GitHub Contribution:** Pull Request #2 – Authentication and Role-Based Navigation.

### 3. Afaaz – Role-Based Maternal Care Dashboards

**Mother Dashboard:**

- Personalized maternal dashboard with postpartum recovery overview.
- Recovery progress cards and timeline updates.
- Saved check-ins and wellness information.
- AI Companion and voice interaction entry points.
- Emergency contact information (112).
- English and Kannada language support.

**ASHA Worker Dashboard:**

- Registered mothers overview and dashboard statistics.
- Mother search and filtering.
- Individual mother profile details.
- Mother registration with form validation.
- Follow-up scheduling and status updates.
- Synthetic local demonstration records.

**JoinCare Dashboard:**

- Healthcare professional application confirmation.
- Professional details and application reference.
- Application status and verification information.
- Clear next steps for applicants.

**Integration and Testing:**

- Added worker dashboard navigation and routes.
- Added dashboard-related access-control tests.
- Preserved existing authentication and role checks.
- Integrated existing frontend API services where available.

**Files Created:**

- `worker-mothers.tsx`
- `worker-demo.ts`
- `worker-demo.test.ts`

**Validation:**

- Production build passed.
- 27 automated tests passed across 5 test files.
- `git diff --check` passed.
- JoinCare application flow tested at a 390px mobile viewport.

**Implementation Notes:**

- ASHA worker records and follow-up workflows use synthetic local demonstration data.
- Live authenticated dashboard browser testing was not verified during the initial implementation because the backend was unavailable.
- Persistent JoinCare application-status retrieval was not supported by a dedicated lookup API at that stage.

---

## Phase 2 – Backend Development and Frontend Integration

### 1. Shoaib – Backend and Database Development

**Contributions:**

- Developed the FastAPI backend.
- Integrated SQLite using SQLAlchemy.
- Created database models for users, staff roles, mothers, follow-ups and professional applications.
- Implemented session-based authentication.
- Added secure password hashing.
- Implemented role-based authorization for mothers and workers.
- Added mother profile creation and updating APIs.
- Implemented postpartum recovery timeline and check-in scheduling endpoints.
- Added ASHA worker mother registration and retrieval endpoints.
- Implemented follow-up creation and status updates.
- Added professional application submission, persistence, approval and rejection workflows.
- Implemented administrator account initialization through environment variables.

**Additional Deliverables:**

- Backend API documentation.
- Environment configuration template.
- Backend automated tests.

**Validation:**

- Initial backend API tests passed.
- Python compilation passed.
- Frontend production build passed.

### 2. Manju – Frontend and Backend Integration

**Contributions:**

- Integrated maternal-care dashboards with backend APIs.
- Connected frontend workflows with backend services.
- Integrated mother profile and recovery-related functionality.
- Connected maternal check-in and recovery workflows.
- Integrated ASHA worker registration and follow-up workflows.
- Worked on JoinCare application integration.
- Replaced the Google authentication interface with traditional email/password authentication.
- Implemented mother registration and sign-in interfaces.
- Added Remember Me functionality.
- Maintained role-based navigation and access control.

**Authentication Details:**

- Public mother registration.
- Email/password sign-in.
- Password validation.
- Session-based authentication.
- Persistent session cookie when Remember Me is enabled.
- Role-based redirection.
- Sign-out functionality.

### 3. Afaaz – Postpartum Care Guide

**Contributions:**

- Developed an educational Postpartum Care Guide within the maternal-care experience.
- Added physical recovery information.
- Added postpartum nutrition guidance.
- Added breastfeeding education.
- Added maternal mental wellness information.
- Added postpartum warning-sign information.
- Implemented English and Kannada content.
- Added expandable educational information sections.
- Included emergency contact guidance.
- Added medical safety disclaimers.

**Files:**

- `frontend/src/features/postpartum-guide.tsx`
- `frontend/src/features/postpartum-guide.test.tsx`

**Implementation Note:**

The guide provides general educational information and does not replace professional medical advice, diagnosis or treatment.

---

## Phase 3 – AI Companion and Local Model Integration

Phase 3 focuses on introducing AI-assisted postpartum educational support through a local Ollama integration and an interactive text-based AI Companion.

### 1. Shoaib – Ollama Backend Integration

**Contributions:**

- Implemented a configurable Ollama chat service.
- Integrated Ollama with the existing FastAPI backend.
- Added the maternal AI conversation endpoint.
- Implemented authenticated mother-session requirements.
- Added AI consent verification.
- Implemented bounded conversation context.
- Ensured conversation content is not persisted by the AI conversation endpoint.
- Added request-size and input validation.
- Implemented timeout handling.
- Added unavailable-model and invalid-response handling.
- Added emergency escalation handling.
- Added diagnosis and medication-related refusal handling.
- Implemented AI response filtering and medical-care disclaimers.
- Added a typed frontend API client method.
- Updated backend API documentation.

**Backend Files Added:**

- `backend/app/ai_api.py`
- `backend/app/ai_service.py`
- `backend/app/ai_safety.py`

**Backend Files Updated:**

- `backend/app/main.py`
- `backend/API.md`
- `backend/.env.example`
- `backend/tests/test_api.py`

**API Endpoint:**

`POST /api/ai/conversation`

The endpoint requires an authenticated mother session with AI consent enabled.

**Validation:**

- 12 backend tests passed.
- Python compilation passed.
- Frontend production build passed.
- Tests covered generated responses, unavailable Ollama, missing models, timeouts, invalid and oversized requests, authentication, consent and safety handling.

**Implementation Limitation:**

Live Ollama generation was not tested in Shoaib's environment. Backend generation was tested using mocked HTTP responses.

**GitHub Contribution:** Pull Request #8 – Ollama Maternal Conversation API.

### 2. Manju – AI Companion Frontend and Model Evaluation

**Contributions:**

- Developed the text-based MaaSaathi AI Companion interface.
- Integrated the frontend with the existing FastAPI AI conversation endpoint.
- Added user and AI message display.
- Implemented loading indicators.
- Added error handling and retry functionality.
- Added conversation reset functionality.
- Implemented bounded, in-memory conversation context.
- Added English and Kannada interface labels.
- Added AI consent and authentication checks.
- Added emergency response display and user-initiated 112 calling.
- Displayed medical-care disclaimers.
- Added responsive styling.
- Added automated frontend component tests.

**Model Evaluation:**

- Inspected the locally available Ollama environment.
- Evaluated the installed `qwen2.5:3b` model.
- Prepared 20 synthetic postpartum-related evaluation prompts.
- Evaluated English and Kannada responses.
- Examined response quality, language consistency, latency and safety behaviour.
- Documented limitations and model suitability.

**Evaluation Findings:**

- Only one model was available for testing, so a multi-model comparison was not possible.
- English responses showed inconsistent quality.
- None of the 10 Kannada responses passed the usability evaluation.
- Some responses contained unsupported claims or language mismatches.
- No model from the tested installation was recommended for maternal-care deployment.

**Documentation:**

`docs/AI_MODEL_EVALUATION.md`

This evaluation is an engineering assessment, not clinical validation.

**Testing Coverage:**

- Message submission and response display.
- Loading states.
- Retry behaviour.
- Authentication and AI consent restrictions.
- Emergency response display.
- Kannada interface rendering.
- Conversation reset.
- Prevention of browser-side conversation persistence.

**GitHub Contribution:** Pull Request #9 – AI Companion Frontend and Model Evaluation.

### 3. Afaaz – Maternal Healthcare Knowledge Base

**Phase 3 Work – In Progress**

The planned contribution is to develop a source-backed maternal healthcare knowledge base for future AI-assisted information retrieval.

**Planned Deliverables:**

- Verified maternal-health source registry.
- English postpartum FAQ content.
- Kannada postpartum FAQ content.
- Knowledge-base validation utility.
- Automated validation tests.
- Knowledge-base documentation.

**Planned Topics:**

- Physical postpartum recovery.
- Nutrition and hydration.
- Breastfeeding education.
- Maternal emotional well-being.
- Postpartum follow-ups.
- General warning signs.
- Professional healthcare support.

All educational content will require appropriate source verification and clinical/language review.

*These Phase 3 contributions will be marked as completed after implementation, testing and Pull Request review.*

---

## AI Implementation Architecture

```text
             MOTHER
                |
                v
       MaaSaathi Frontend
                |
                v
        AI Companion UI
                |
                v
          FastAPI Backend
                |
                v
       Authentication & Consent
                |
                v
          AI Safety Layer
                |
                v
        Ollama Chat Service
                |
                v
         Local AI Model
                |
                v
        AI-generated Response
                |
                v
          MOTHER
```

The frontend communicates with Ollama only through the MaaSaathi backend.

The current AI conversation endpoint does not yet retrieve information from Afaaz's planned knowledge base. Knowledge retrieval integration is a future development task.

---

## AI Safety and Privacy

MaaSaathi's AI Companion is designed for general educational support.

Implemented safeguards include:

- Authenticated mother-session requirement.
- Explicit AI consent requirement.
- Bounded message and conversation-context lengths.
- Request-size limits.
- Emergency keyword escalation.
- Diagnosis and medication-related refusal handling.
- Unsafe response filtering.
- Medical-care disclaimers.
- No conversation-content persistence by the AI conversation endpoint.
- In-memory frontend conversation context.

**Important:** These safeguards reduce some risks but do not guarantee medically accurate or clinically safe AI responses.

MaaSaathi does not replace qualified healthcare professionals, clinical diagnosis, treatment or emergency medical services.

---

## Current Project Status

| Component | Status |
|---|---|
| Frontend foundation | Completed |
| Mother Dashboard | Implemented |
| ASHA Worker Dashboard | Implemented |
| JoinCare Portal | Implemented |
| Email/password authentication | Implemented |
| Backend API and database | Implemented |
| Postpartum Care Guide | Implemented |
| Ollama backend integration | Implemented |
| AI conversation endpoint | Implemented |
| AI Companion frontend | Implemented |
| Local model evaluation | Completed |
| Maternal knowledge base | In progress |
| Knowledge-base retrieval integration | Planned |
| Clinician-led AI validation | Pending |

### Important AI Model Limitation

The locally tested `qwen2.5:3b` model did not demonstrate sufficient Kannada response quality or consistent safety behaviour for maternal-care conversations.

No model from the tested local installation is currently recommended for deployment.

Further model evaluation and qualified clinical and Kannada-language review are required before relying on AI-generated maternal-health information.

---

## Future Scope

- Complete the bilingual maternal healthcare knowledge base.
- Integrate source-backed knowledge retrieval.
- Evaluate additional local AI models.
- Improve Kannada language response quality.
- Conduct clinician-reviewed AI safety evaluation.
- Improve postpartum recovery tracking.
- Expand voice-based interaction.
- Strengthen ASHA worker and healthcare professional coordination.
- Improve deployment and database scalability.
- Conduct broader integration and usability testing.

---

## Documentation

- `README.md` – Project overview and contribution history.
- `backend/API.md` – Backend API documentation.
- `backend/.env.example` – Backend configuration template.
- `docs/AI_MODEL_EVALUATION.md` – Local Ollama model evaluation report.

---

## GitHub Contributions

| Phase | Member | Contribution | Pull Request |
|---|---|---|---|
| Phase 1 | Manju | Frontend foundation | — |
| Phase 1 | Shoaib | Authentication and navigation | #2 |
| Phase 1 | Afaaz | Maternal care dashboards | — |
| Phase 2 | Shoaib | Backend and database development | — |
| Phase 2 | Manju | Authentication and frontend-backend integration | — |
| Phase 2 | Afaaz | Postpartum Care Guide | — |
| Phase 3 | Shoaib | Ollama backend integration | #8 |
| Phase 3 | Manju | AI Companion and model evaluation | #9 |
| Phase 3 | Afaaz | Maternal healthcare knowledge base | In progress |

**Repository:** https://github.com/mohammedafaaz/MaaSaathi

---

## Disclaimer

MaaSaathi is a maternal healthcare support and educational platform. Its AI-generated information is not a substitute for professional medical consultation, clinical diagnosis, treatment or emergency healthcare services.
