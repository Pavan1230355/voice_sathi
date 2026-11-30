# VoiceSathi Implementation Plan

VoiceSathi is an accessible, voice-first healthcare access tool designed for elderly and low-literacy users in India, supporting Telugu, Hindi, Tamil, and English. It enables users to book doctor appointments by speaking, with every detail read back and confirmed before booking.

## User Review Required

> [!IMPORTANT]
> - **No API Keys Required**: The app runs entirely out-of-the-box using the browser's Web Speech API and Web Speech Synthesis, backed by a deterministic multilingual rule-based Hybrid Intent Engine in Python FastAPI.
> - **Fallback Storage**: If MongoDB is not running, the backend automatically falls back to an in-memory/JSON-file store seeded with 25 realistic synthetic clinics across Hyderabad.
> - **Safety Layer**: Instant detection of emergency keywords across all 4 languages to redirect to 108/112, plus strict guardrails against medical diagnosis.

## Open Questions

- None. Proceeding with full-stack implementation as specified.

## Proposed Changes

### Dataset & Backend (`backend/`)
- **[NEW]** `dataset/clinics.json`: 25 synthetic clinics across Hyderabad areas (Kukatpally, Ameerpet, Secunderabad, Gachibowli, etc.) with 14-day slot schedules.
- **[NEW]** `backend/app/database/db.py`: MongoDB client with automatic in-memory JSON fallback.
- **[NEW]** `backend/app/assistant/parser.py`: Multilingual rule-based parser (Telugu, Hindi, Tamil, English) for specialties, dates, times, locations, intent, and yes/no.
- **[NEW]** `backend/app/assistant/state_machine.py`: Explicit booking state machine (`GREETING` -> `LANGUAGE_SELECTED` -> `COLLECTING` -> `SHOWING_CLINICS` -> `SLOT_SELECTION` -> `READ_BACK` -> `AWAITING_CONFIRMATION` -> `BOOKED`).
- **[NEW]** `backend/app/assistant/safety.py`: Emergency keyword detection and medical advice guardrails.
- **[NEW]** `backend/app/api/`: FastAPI routers for auth, assistant, clinics, slots, appointments, reminders, family, admin, and health.
- **[NEW]** `backend/tests/`: Pytest test suite covering 40+ parser cases, date resolution, state machine, emergency detection, and atomicity/double-booking prevention.

### Frontend (`frontend/`)
- **[NEW]** Vite + React + TypeScript + Tailwind CSS project structure.
- **[NEW]** i18n translation files for Telugu, Hindi, Tamil, and English.
- **[NEW]** Screens:
  - Home / Voice-first landing (`Home.tsx`)
  - Voice Assistant with live waveform, transcripts, slot chips, and speech playback (`VoiceAssistant.tsx`)
  - Clinic Results & Discovery with Leaflet map and filters (`ClinicsView.tsx`, `ClinicDetail.tsx`)
  - Confirmation screen with reference number, WhatsApp sharing, and `.ics` download (`Confirmation.tsx`)
  - My Appointments & Reminders with reschedule/cancel and demo audio trigger (`Appointments.tsx`)
  - Family Helper Mode (`FamilyMode.tsx`)
  - Elder Mode / Accessibility settings toggle (`ElderMode.tsx`)
  - Admin / Judges Dashboard (`AdminDashboard.tsx`)

### DevOps & Documentation
- **[NEW]** `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`.
- **[NEW]** `README.md` with architecture diagram (Mermaid), setup, demo script, and limitations.
- **[NEW]** `docs/API.md`.

## Verification Plan

### Automated Tests
- Run `pytest` in `backend/` to verify parser, date resolution, state machine, and safety checks.
- Build frontend with Vite.

### Manual Verification
- Golden Demo Path walk-through in Telugu, Hindi, Tamil, and English.
- Emergency keyword redirection check (e.g. "gunde noppi").
- Elder mode text scaling and touch targets verification.
