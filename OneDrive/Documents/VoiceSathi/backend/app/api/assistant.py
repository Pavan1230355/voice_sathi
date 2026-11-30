from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.app.assistant.state_machine import process_message, SESSIONS
from backend.app.database.db import get_db

router = APIRouter(prefix="/assistant", tags=["assistant"])

class MessageRequest(BaseModel):
    session_id: str
    language: str = "en"
    text: str

@router.post("/message")
def assistant_message(req: MessageRequest):
    db = get_db()
    clinics = db["clinics"] if isinstance(db, dict) else list(db.clinics.find({}, {"_id": 0}))
    result = process_message(req.session_id, req.language, req.text, clinics)
    return result

class ResetRequest(BaseModel):
    session_id: str

@router.post("/reset")
def assistant_reset(req: ResetRequest):
    if req.session_id in SESSIONS:
        del SESSIONS[req.session_id]
    return {"status": "success", "message": "Session reset"}
