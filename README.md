# MaaSaathi – AI-Powered Maternal Care Platform

### Every Mother Deserves Care Beyond Childbirth.

MaaSaathi is a digital maternal healthcare support platform designed to assist mothers throughout their postpartum recovery journey.

The platform aims to bridge the gap between mothers, ASHA workers and healthcare professionals through accessible technology, AI-assisted support and coordinated care.

## Problem Statement

Childbirth does not mark the end of a mother's healthcare journey. After delivery, mothers experience physical, emotional and psychological challenges that often go unnoticed due to limited awareness, inadequate follow-ups and lack of continuous support.

MaaSaathi aims to make postpartum care more accessible, personalised and continuous.

## Key Features

- **Mother Dashboard:** Postpartum recovery tracking and maternal support.
- **AI Companion:** AI-assisted conversations and guidance.
- **Voice Interaction:** Accessible voice-based communication.
- **Multilingual Support:** Kannada and English language accessibility.
- **ASHA Worker Portal:** Mother registration and follow-up coordination.
- **JoinCare Portal:** Healthcare professional and care-team coordination.
- **Recovery Tracking:** Monitoring postpartum recovery progress.
- **Care Coordination:** Connecting mothers with appropriate healthcare support.
- **User Authentication:** Email/password-based registration and sign-in.
- **Remember Me:** Persistent sign-in sessions when enabled, subject to backend session support.

## Authentication

MaaSaathi is transitioning to a standard email/password authentication system.

Planned authentication features:

- User registration with required personal details.
- Sign-in using email and password.
- Password confirmation during registration.
- Remember Me option for persistent sessions.
- Secure session-based authentication.
- Role-based redirection after successful sign-in.
- Sign-out functionality.

Google sign-in is being removed from the authentication interface.

**Important:** Public registration must not allow users to assign themselves privileged roles such as administrator or auditor. Healthcare professionals must follow the JoinCare application and approval process.

*Registration and Remember Me are under implementation. Their availability depends on the corresponding backend API and session-cookie support.*

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite

### Planned / Integrated Services
- AI-powered assistance
- Voice processing
- Database services
- Backend API integration

## Project Structure

```text
MaaSaathi/
│
├── README.md
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── auth.py
│   ├── test_api.py
│   ├── API.md
│   └── requirements.txt
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── features/
    │   ├── styles/
    │   ├── App.tsx
    │   └── main.tsx
    │
    ├── package.json
    └── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Python
- Git

### Frontend Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the frontend directory:

```bash
cd MaaSaathi/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

### Backend Installation

Navigate to the backend directory:

```bash
cd ../backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server using the project's configured FastAPI entry point.

Refer to `backend/API.md` for available API endpoints and configuration details.

### Production Build

From the frontend directory:

```bash
npm run build
```

---

# Team Contributions

## Phase 1

### Manju – Frontend Foundation

- Created the initial README and frontend project structure.
- Established the basic interface and frontend foundation for MaaSaathi.

### Shoaib – Authentication and Role-Based Navigation

Implemented the initial frontend authentication and navigation improvements to support different user roles.

**Key Contributions:**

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
- Frontend production build completed successfully.
- All 25 tests passed.
- `git diff --check` completed without errors.

**GitHub Contribution:** Pull Request #2 – Authentication and Role-Based Navigation.

### Afaaz – Dashboard Development

Implemented dashboard interfaces and core workflows for mothers, ASHA workers and healthcare professionals.

**1. Mother Dashboard**
- Personalized maternal dashboard with postpartum recovery overview.
- Recovery progress cards and timeline updates.
- Saved check-ins and wellness information.
- AI Companion and voice interaction entry points.
- Emergency contact information (112).
- English and Kannada language support.

**2. ASHA Worker Dashboard**
- Registered mothers overview and dashboard statistics.
- Mother search and filtering.
- Individual mother profile details.
- Mother registration with form validation.
- Follow-up scheduling and status updates.
- Synthetic local demo records for demonstration.

**3. JoinCare Dashboard**
- Healthcare professional application confirmation.
- Professional details and application reference.
- Application status and verification information.
- Clear next steps for applicants.

**4. Integration and Testing**
- Added worker dashboard navigation and routes.
- Added dashboard-related access-control tests.
- Preserved existing authentication and role checks.
- Integrated existing frontend API services where available.

**Files Created:**
- `worker-mothers.tsx`
- `worker-demo.ts`
- `worker-demo.test.ts`

**Files Modified:**
- `App.tsx`
- `Shells.tsx`
- `mother.tsx`
- `public.tsx`
- `staff-status.tsx`
- `access.test.ts`
- `globals.css`

**Validation Results:**
- Production build: Passed.
- Automated tests: 27 passed across 5 test files.
- Git diff check: Passed.
- JoinCare application flow tested at a 390px mobile viewport.

**Implementation Notes:**
- ASHA worker records and follow-up workflows currently use synthetic local demo data.
- Live backend integration for authenticated dashboard browser testing was not verified because the backend was unavailable during testing.
- JoinCare application details are displayed after submission; persistent application-status retrieval is not yet supported by a dedicated lookup API.


# Phase 2 – Core Implementation and Integration

During Phase 2, the MaaSaathi team focused on transforming the initial frontend prototype into a functional maternal-care platform through backend development, frontend integration and postpartum educational support.

## 1. Shoaib – Backend and Database Development

**Implemented:**
- Developed the FastAPI backend.
- Integrated SQLite database using SQLAlchemy.
- Implemented user management and staff roles.
- Added secure session-based authentication and password hashing.
- Implemented role-based authorization.
- Developed mother profile creation and updating APIs.
- Added postpartum recovery timeline and maternal check-in scheduling.
- Implemented ASHA worker mother registration and retrieval.
- Added follow-up creation and status management.
- Implemented professional application submission, persistence, approval and rejection.
- Added administrator initialization through environment variables.

**Additional Deliverables:**
- API documentation (`API.md`).
- Environment configuration template (`.env.example`).
- Backend automated tests.

**Validation:**
- 4 backend tests passed.
- Python source compilation passed.

## 2. Manju – Frontend and Backend Integration

**Implemented:**
- Integrated existing maternal-care dashboards with backend APIs.
- Connected frontend workflows with backend services.
- Worked on integrating mother profile and recovery information.
- Integrated maternal check-in and recovery workflows.
- Connected ASHA worker registration and follow-up workflows.
- Worked on integrating JoinCare application functionality.
- Improved frontend data handling and API communication.

**Validation:**
- Frontend production build passed.
- Integration changes reviewed through Git.

## 3. Afaaz – Postpartum Care Guide

**Implemented:**
- Developed an educational Postpartum Care Guide within the Mother Dashboard.
- Added educational categories covering physical recovery, nutrition, breastfeeding and maternal mental wellness.
- Added postpartum warning-sign information.
- Implemented Kannada and English content.
- Added expandable educational information cards.
- Included emergency contact guidance.
- Added medical safety disclaimers.

**Validation:**
- Production build: To be updated after implementation.
- Component tests: To be updated after implementation.

## Phase 2 Technology Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy
- SQLite

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Security**
- Signed session authentication
- PBKDF2-SHA256 password hashing
- Role-based authorization

## Implementation Notes

- Google OAuth requires provider credentials and is not yet available in the current backend implementation.
- AI Companion and voice integration remain future development tasks.
- SQLite is currently used for development and small deployments.
- The Postpartum Care Guide provides educational information and does not replace professional medical care.
- Further integration and testing are required before considering all workflows production-ready.


---

## Phase 2

### Shoaib – Backend Development and API Integration

Implemented the initial FastAPI backend and database services for MaaSaathi.

**Key Contributions:**

- Developed the FastAPI backend.
- Integrated SQLite using SQLAlchemy.
- Created database models for users, staff roles, mothers, follow-ups and professional applications.
- Implemented session-based authentication.
- Added staff login and logout functionality.
- Implemented role-based authorization for mothers and workers.
- Added mother profile creation and updating.
- Implemented postpartum recovery timeline and check-in scheduling endpoints.
- Added ASHA worker mother registration and retrieval endpoints.
- Implemented follow-up creation and status updates.
- Added professional application submission and approval/rejection workflows.
- Implemented initial administrator account seeding through environment variables.
- Added API documentation and environment configuration examples.

**Backend Files Updated:**
- `main.py`
- `database.py`
- `models.py`
- `schemas.py`
- `auth.py`
- `test_api.py`
- `API.md`
- `requirements.txt`
- `.gitignore`

**Validation:**
- Backend API tests passed.
- Python compilation passed.
- Frontend production build passed.
- `git diff --check` completed successfully.

**Implementation Notes:**
- SQLite is currently used for development and smaller deployments.
- Google OAuth provider integration is not available in the current backend.
- AI and voice services, report storage, invitations and detailed audit APIs are not yet implemented.
- A database migration framework has not yet been added.

### Manju – Frontend and Backend Integration

Working on connecting the existing frontend workflows with the FastAPI backend.

**Key Responsibilities:**

- Integrating dashboard workflows with backend APIs.
- Connecting maternal profile and recovery-related functionality.
- Integrating ASHA worker registration and follow-up workflows.
- Connecting JoinCare application functionality.
- Replacing the Google authentication interface with standard email/password authentication.
- Implementing user registration and sign-in interfaces.
- Adding a Remember Me option for persistent sessions.
- Maintaining role-based navigation and access control.

**Authentication Update – In Progress:**

- Email/password registration.
- Email/password sign-in.
- Password confirmation and form validation.
- Remember Me functionality.
- Secure session handling through backend support.
- Removal of Google sign-in from the user interface.

*The registration endpoint and persistent session behavior must be verified with the backend before these features are marked as complete.*

### Afaaz – Additional Maternal Care Features

Additional maternal education and support features can be documented here once implementation and testing are completed.

---

## Project Status and Future Scope

MaaSaathi is being developed incrementally, with the frontend foundation, role-based dashboards and initial backend services implemented.

**Current development priorities:**

- Complete email/password registration and authentication.
- Verify persistent session functionality.
- Complete frontend-backend integration.
- Improve postpartum recovery tracking.
- Integrate AI-assisted maternal support.
- Develop voice-based interaction.
- Expand multilingual accessibility.
- Strengthen healthcare professional and ASHA worker coordination.

**Note:** MaaSaathi is intended as a maternal support platform and does not replace professional medical consultation, diagnosis or emergency healthcare services.