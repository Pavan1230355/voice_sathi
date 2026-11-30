from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from backend.app.api.appointments import APPOINTMENTS_STORE

router = APIRouter(prefix="/clinic-portal", tags=["clinic-portal"])

# In-memory queue state for token simulation
QUEUE_STATE = {
    "current_serving": 4,
    "tokens": {
        "apt_01": {"token_no": 7, "status": "Arrived"}
    }
}

class StatusUpdate(BaseModel):
    status: str # Arrived, Completed, No-show

class CallNextRequest(BaseModel):
    increment: int = 1

@router.get("/appointments")
def get_portal_appointments():
    # Enrich appointments with token and status
    enriched = []
    for apt in APPOINTMENTS_STORE:
        t_info = QUEUE_STATE["tokens"].get(apt["id"], {"token_no": 7, "status": apt["status"]})
        enriched.append({
            **apt,
            "token_no": t_info["token_no"],
            "portal_status": t_info["status"]
        })
    return {
        "current_serving": QUEUE_STATE["current_serving"],
        "appointments": enriched
    }

@router.patch("/appointments/{apt_id}/status")
def update_portal_status(apt_id: str, req: StatusUpdate):
    for apt in APPOINTMENTS_STORE:
        if apt["id"] == apt_id:
            apt["status"] = req.status.lower()
            if apt_id not in QUEUE_STATE["tokens"]:
                QUEUE_STATE["tokens"][apt_id] = {"token_no": 7, "status": req.status}
            else:
                QUEUE_STATE["tokens"][apt_id]["status"] = req.status
            return {"status": "success", "appointment": apt}
    raise HTTPException(status_code=404, detail="Appointment not found")

@router.post("/queue/next")
def call_next_token():
    QUEUE_STATE["current_serving"] += 1
    return {"status": "success", "current_serving": QUEUE_STATE["current_serving"]}
