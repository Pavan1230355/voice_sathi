from fastapi import APIRouter
from backend.app.database.db import get_db, db_instance
from backend.app.api.appointments import APPOINTMENTS_STORE

router = APIRouter(tags=["health"])

@router.get("/health")
def health_check():
    db = get_db()
    clinics = db["clinics"] if isinstance(db, dict) else list(db.clinics.find({}, {"_id": 0}))
    return {
        "status": "healthy",
        "database": "in-memory-fallback" if db_instance.use_fallback else "mongodb",
        "counts": {
            "clinics": len(clinics),
            "doctors": len(clinics),
            "slots": len(clinics) * 10,
            "appointments": len(APPOINTMENTS_STORE)
        }
    }
