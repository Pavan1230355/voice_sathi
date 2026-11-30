# VoiceSathi 🩺

> "Healthcare access, simply by speaking."

VoiceSathi lets an elderly or low-literacy person in India book a doctor's appointment just by speaking in **Telugu, Hindi, Tamil, or English**, with every important detail read back and confirmed before anything is booked.

## Problem Statement
Millions of elderly and low-literacy individuals in India struggle with complex multi-step mobile apps, English-only interfaces, and text-heavy booking forms when trying to access basic healthcare.

## Solution & Architecture
VoiceSathi provides a voice-first, multilingual healthcare access platform featuring:
- **Multilingual Web Speech API & Synthesis** (Telugu, Hindi, Tamil, English).
- **Hybrid Intent Engine** (Rule-based multilingual deterministic parser + optional LLM tier).
- **Explicit Booking State Machine** ensuring nothing is booked without explicit confirmation.
- **Safety Layer** with instant emergency keyword detection (108/112) and medical advice guardrails.
- **Elder Mode & Family Helper Mode** complying with accessibility and consent guidelines.

### Architecture Diagram
```mermaid
graph TD
    A[Browser / PWA Web Speech API] -->|Audio/Text Transcript| B[FastAPI Backend /api]
    B --> C[Hybrid Intent Engine / Rule Parser]
    B --> D[Explicit State Machine]
    C --> E[Safety Layer / Emergency Detection]
    D --> F[MongoDB / In-Memory JSON Store]
    F --> G[Dataset: 25 Synthetic Clinics]
    B --> H[Browser Speech Synthesis / Read-Back]
```

## Setup & Running

### Backend
```bash
cd backend
python -m pip install -r requirements.txt
python -m pytest tests/
uvicorn backend.app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Docker Compose
```bash
docker-compose up --build
```

## Golden Demo Path (90 Seconds)
1. Open app -> Select language (e.g., **తెలుగు**).
2. Tap the giant mic button and say: *"Naaku repu morning general doctor kavali, Kukatpally lo"*.
3. Review extracted slot chips: [General Physician] [Kukatpally] [Tomorrow] [Morning].
4. Pick matching clinic and slot (10:30 AM).
5. Listen to read-back in Telugu and say *"avunu"* (Yes).
6. View confirmation screen with reference number, big green tick, WhatsApp share, and `.ics` download.

## Known Limitations
- Sample clinics only; demo bookings only.
- Speech recognition quality depends on browser support and device microphone.
- Real-world deployment requires clinic integrations and compliance under India's DPDP Act.
