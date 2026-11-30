from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database.db import init_db
from backend.app.api import auth, clinics, assistant, appointments, reminders, family, admin, health, clinic_portal

app = FastAPI(title="VoiceSathi API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

app.include_router(auth.router, prefix="/api")
app.include_router(clinics.router, prefix="/api")
app.include_router(assistant.router, prefix="/api")
app.include_router(appointments.router, prefix="/api")
app.include_router(reminders.router, prefix="/api")
app.include_router(family.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(clinic_portal.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Welcome to VoiceSathi API. Healthcare access, simply by speaking."}
