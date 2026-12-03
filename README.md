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

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Planned / Integrated Services**
- AI-powered assistance
- Backend API integration
- Voice processing
- Database services

## Project Structure

```text
MaaSaathi/
│
├── README.md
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
- Git

### Installation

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

### Production Build

```bash
npm run build
```

## Shoaib – Phase 1 Contributions

### Authentication and Role-Based Navigation

Implemented frontend authentication and navigation improvements to support different user roles across the MaaSaathi platform.

**Key Contributions:**

- Added staff credential-based sign-in alongside Google sign-in.
- Implemented role-based redirection after successful sign-in.
- Added appropriate workspace navigation for mothers, workers, administrators and care-team members.
- Improved care-team application form validation, including trimming and checking required fields.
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
