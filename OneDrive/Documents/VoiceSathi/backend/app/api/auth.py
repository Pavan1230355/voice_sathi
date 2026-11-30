from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginRequest(BaseModel):
    name: str
    phone: str

class VerifyRequest(BaseModel):
    phone: str
    otp: str

@router.post("/demo-login")
def demo_login(req: LoginRequest):
    if not req.name or not req.phone:
        raise HTTPException(status_code=400, detail="Name and phone are required")
    demo_otp = "1234"
    return {
        "status": "success",
        "message": f"Demo OTP sent to {req.phone}",
        "demo_otp": demo_otp
    }

@router.post("/verify-otp")
def verify_otp(req: VerifyRequest):
    if req.otp != "1234":
        raise HTTPException(status_code=400, detail="Invalid OTP. Use demo OTP 1234")
    token = str(uuid.uuid4())
    return {
        "status": "success",
        "token": token,
        "user": {
            "name": "Lakshmamma",
            "phone": req.phone,
            "area": "Kukatpally",
            "language": "te"
        }
    }
