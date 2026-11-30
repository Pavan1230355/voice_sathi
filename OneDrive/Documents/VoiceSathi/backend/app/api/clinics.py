from fastapi import APIRouter, Query, HTTPException
from backend.app.database.db import get_db
from backend.app.api.appointments import APPOINTMENTS_STORE

router = APIRouter(prefix="/clinics", tags=["clinics"])

@router.get("")
def get_clinics(area: str = None, specialty: str = None, language: str = None):
    db = get_db()
    clinics = db["clinics"] if isinstance(db, dict) else list(db.clinics.find({}, {"_id": 0}))

    filtered = []
    for c in clinics:
        if area and area.strip() and area.lower() != "all":
            if area.lower() not in c["area"].lower():
                continue
        if specialty and specialty.strip() and specialty.lower() != "all":
            if specialty.lower() not in c["specialty"].lower():
                continue
        if language and language.strip():
            if language.lower() not in [l.lower() for l in c["languages"]]:
                continue
        filtered.append(c)
    return filtered

@router.get("/{clinic_id}/queue")
def get_clinic_queue(clinic_id: str, date: str = None):
    # Issue 4: Shared queue endpoint
    from backend.app.api.clinic_portal import QUEUE_STATE
    return {
        "current_serving": QUEUE_STATE["current_serving"],
        "queue_count": len(APPOINTMENTS_STORE)
    }

@router.get("/{clinic_id}")
def get_clinic(clinic_id: str):
    db = get_db()
    clinics = db["clinics"] if isinstance(db, dict) else list(db.clinics.find({}, {"_id": 0}))
    for c in clinics:
        if c["id"] == clinic_id:
            return c
    raise HTTPException(status_code=404, detail="Clinic not found")
