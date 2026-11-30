# VoiceSathi API Documentation

Base URL: `/api`

## Endpoints

### Auth
- `POST /auth/demo-login` - Request demo OTP
- `POST /auth/verify-otp` - Verify OTP and receive JWT session token

### Assistant
- `POST /assistant/message` - Send voice/text transcript. Body: `{session_id, language, text}` -> returns intent, slots, reply, state, ui_payload
- `POST /assistant/reset` - Reset conversation session

### Clinics
- `GET /clinics?area=&specialty=&language=` - List synthetic clinics
- `GET /clinics/{id}` - Get clinic details

### Appointments
- `GET /appointments` - List appointments
- `POST /appointments` - Book appointment
- `PATCH /appointments/{id}` - Update appointment status
- `DELETE /appointments/{id}` - Cancel appointment

### Reminders
- `GET /reminders` - Get reminders
- `POST /reminders/{id}/trigger` - Trigger reminder audio playback (demo)

### Family
- `GET /family` - Get family links
- `POST /family/link` - Add family helper link
- `DELETE /family/link/{id}` - Revoke family access

### Admin & Health
- `GET /admin/stats` - Judges analytics dashboard
- `POST /admin/seed` - Seed synthetic demo sessions
- `GET /health` - Health check status
