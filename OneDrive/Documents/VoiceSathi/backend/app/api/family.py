from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid

router = APIRouter(prefix="/family", tags=["family"])

FAMILY_STORE = [
    {
        "id": "fam_01",
        "helper_name": "Ravi",
        "relation": "Son",
        "phone": "+919876543210",
        "patient_name": "Lakshmamma"
    }
]

class FamilyLinkRequest(BaseModel):
    helper_name: str
    relation: str
    phone: str
    patient_name: str = "Lakshmamma"

@router.get("")
def get_family():
    return FAMILY_STORE

@router.post("/link")
def add_family_link(req: FamilyLinkRequest):
    link = {
        "id": "fam_" + str(uuid.uuid4())[:6],
        "helper_name": req.helper_name,
        "relation": req.relation,
        "phone": req.phone,
        "patient_name": req.patient_name
    }
    FAMILY_STORE.append(link)
    return link

@router.delete("/link/{link_id}")
def delete_family_link(link_id: str):
    global FAMILY_STORE
    initial_len = len(FAMILY_STORE)
    FAMILY_STORE = [f for f in FAMILY_STORE if f["id"] != link_id]
    if len(FAMILY_STORE) == initial_len:
        raise HTTPException(status_code=404, detail="Link not found")
    return {"status": "success", "message": "Family link revoked"}
