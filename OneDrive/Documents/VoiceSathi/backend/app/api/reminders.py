from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/reminders", tags=["reminders"])

REMINDERS_STORE = [
    {
        "id": "rem_01",
        "appointment_id": "apt_01",
        "message": "Reminder: General doctor appointment on Tuesday, 1 December 2026 at 10:30 AM at Sample - Sri Sai Family Clinic, Kukatpally.",
        "time": "Evening before",
        "triggered": False
    }
]

@router.get("")
def get_reminders():
    return REMINDERS_STORE

@router.post("/{rem_id}/trigger")
def trigger_reminder(rem_id: str):
    for r in REMINDERS_STORE:
        if r["id"] == rem_id:
            r["triggered"] = True
            return {"status": "success", "message": "Reminder played aloud in Telugu!", "reminder": r}
    raise HTTPException(status_code=404, detail="Reminder not found")
