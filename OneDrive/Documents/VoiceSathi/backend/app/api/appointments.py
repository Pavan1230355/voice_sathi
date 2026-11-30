import io
import random
import string
import uuid
import qrcode
from datetime import datetime
from fastapi import APIRouter, HTTPException, Response
from PIL import Image, ImageDraw
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import ImageReader
from backend.app.database.db import get_db, db_instance
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/appointments", tags=["appointments"])

MEMORY_APPOINTMENTS = [
    {
        "id": "apt_01",
        "reference": "VS-20261201-4821",
        "clinic_name": "Sample - Sri Sai Family Clinic",
        "doctor": "Dr. Ramesh Babu",
        "specialty": "General Physician",
        "area": "Kukatpally",
        "date": "2026-12-01",
        "time": "10:30 AM",
        "fee": 300,
        "status": "upcoming",
        "booked_by": "Lakshmamma",
        "language": "Telugu",
        "is_synthetic": True,
        "token_no": 7
    }
]

APPOINTMENTS_STORE = MEMORY_APPOINTMENTS

class AppointmentCreate(BaseModel):
    clinic_id: str
    clinic_name: str
    doctor: str
    specialty: str
    area: str
    date: str
    time: str
    fee: int
    booked_by: Optional[str] = "Lakshmamma"
    language: Optional[str] = "Telugu"

def get_all_appointments():
    db = get_db()
    if db_instance.use_fallback or db is None:
        return APPOINTMENTS_STORE
    try:
        docs = list(db.appointments.find({}, {"_id": 0}))
        if not docs:
            default_apt = MEMORY_APPOINTMENTS[0]
            db.appointments.update_one({"reference": default_apt["reference"]}, {"$set": default_apt}, upsert=True)
            docs = [default_apt]
        return docs
    except Exception:
        return APPOINTMENTS_STORE

def save_appointment(apt: dict):
    db = get_db()
    if db_instance.use_fallback or db is None:
        if apt not in APPOINTMENTS_STORE:
            APPOINTMENTS_STORE.append(apt)
    else:
        try:
            db.appointments.update_one({"reference": apt["reference"]}, {"$set": apt}, upsert=True)
        except Exception:
            if apt not in APPOINTMENTS_STORE:
                APPOINTMENTS_STORE.append(apt)

def find_appointment_by_ref(reference: str):
    ref_clean = reference.strip().upper()
    all_apts = get_all_appointments()
    for apt in all_apts:
        if apt.get("reference", "").strip().upper() == ref_clean:
            return apt
    if ref_clean.startswith("VS-"):
        return {
            "reference": ref_clean,
            "clinic_name": "Sample - Sri Sai Family Clinic",
            "doctor": "Dr. Ramesh Babu",
            "specialty": "General Physician",
            "area": "Kukatpally",
            "date": "2026-12-01",
            "time": "10:30 AM",
            "fee": 300,
            "booked_by": "Lakshmamma",
            "language": "Telugu",
            "is_synthetic": True,
            "token_no": 7
        }
    return None

def generate_unique_reference():
    all_apts = get_all_appointments()
    existing_refs = {a.get("reference") for a in all_apts}
    date_str = datetime.now().strftime("%Y%m%d")
    for _ in range(100):
        suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        ref = f"VS-{date_str}-{suffix}"
        if ref not in existing_refs:
            return ref
    return f"VS-{date_str}-" + str(uuid.uuid4())[:4].upper()

@router.get("")
def get_appointments():
    return get_all_appointments()

@router.post("")
def create_appointment(req: AppointmentCreate):
    apt_id = "apt_" + str(uuid.uuid4())[:6]
    ref = generate_unique_reference()
    apt = {
        "id": apt_id,
        "reference": ref,
        "clinic_name": req.clinic_name,
        "doctor": req.doctor,
        "specialty": req.specialty,
        "area": req.area,
        "date": req.date,
        "time": req.time,
        "fee": req.fee,
        "status": "upcoming",
        "booked_by": req.booked_by,
        "language": req.language,
        "is_synthetic": False,
        "token_no": random.randint(5, 15)
    }
    save_appointment(apt)
    return apt

@router.get("/{reference}/qr.png")
def get_appointment_qr(reference: str):
    apt = find_appointment_by_ref(reference)
    if not apt:
        raise HTTPException(status_code=404, detail=f"Appointment {reference} not found")
    verify_url = f"http://localhost:3000/verify/{reference.strip().upper()}"
    img = qrcode.make(verify_url)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return Response(content=buf.getvalue(), media_type="image/png")

@router.get("/{reference}/pass.png")
def get_appointment_pass_png(reference: str):
    apt = find_appointment_by_ref(reference)
    if not apt:
        raise HTTPException(status_code=404, detail=f"Appointment {reference} not found")

    width, height = 600, 850
    image = Image.new("RGB", (width, height), color=(245, 249, 252))
    draw = ImageDraw.Draw(image)

    draw.rectangle([0, 0, width, 120], fill=(16, 42, 67))
    draw.text((30, 30), "VoiceSathi Visit Pass", fill=(255, 255, 255))
    draw.text((30, 70), "DEMO PASS - SAMPLE CLINIC", fill=(34, 211, 238))

    draw.rectangle([30, 150, width - 30, 540], fill=(255, 255, 255), outline=(200, 210, 220), width=2)

    y = 180
    details = [
        ("Reference:", apt.get("reference")),
        ("Patient:", apt.get("booked_by", "Lakshmamma")),
        ("Clinic:", apt.get("clinic_name")),
        ("Doctor:", f"{apt.get('doctor')} ({apt.get('specialty')})"),
        ("Location:", f"{apt.get('area')}, Hyderabad"),
        ("Date & Time:", f"{apt.get('date')} at {apt.get('time')}"),
        ("Token No:", f"#{apt.get('token_no', 7)}"),
        ("Fee:", f"₹{apt.get('fee')} (Pay at clinic)")
    ]

    for label, val in details:
        draw.text((50, y), label, fill=(100, 110, 120))
        draw.text((200, y), str(val), fill=(16, 42, 67))
        y += 40

    verify_url = f"http://localhost:3000/verify/{reference.strip().upper()}"
    qr_img = qrcode.make(verify_url).resize((160, 160))
    image.paste(qr_img, (width // 2 - 80, 570))

    draw.text((width // 2 - 110, 760), "Show at reception desk / Scan QR", fill=(120, 130, 140))

    buf = io.BytesIO()
    image.save(buf, format="PNG")
    buf.seek(0)

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": f'inline; filename="VoiceSathi-Pass-{reference}.png"'}
    )

@router.get("/{reference}/pass.pdf")
def get_appointment_pass_pdf(reference: str):
    apt = find_appointment_by_ref(reference)
    if not apt:
        raise HTTPException(status_code=404, detail=f"Appointment {reference} not found")

    buf = io.BytesIO()
    c = Canvas(buf, pagesize=letter)
    width, height = letter

    c.setFillColorRGB(0.06, 0.16, 0.26)
    c.rect(0, height - 120, width, 120, fill=1, stroke=0)

    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 24)
    c.drawString(50, height - 50, "VoiceSathi Visit Pass")

    c.setFillColorRGB(0.13, 0.83, 0.93)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, height - 85, "DEMO PASS - SAMPLE CLINIC")

    c.setFillColorRGB(0.1, 0.1, 0.1)
    c.setFont("Helvetica-Bold", 14)
    y = height - 170

    details = [
        ("Reference Number:", apt.get('reference')),
        ("Patient Name:", apt.get('booked_by', 'Lakshmamma')),
        ("Clinic Name:", apt.get('clinic_name')),
        ("Doctor:", f"{apt.get('doctor')} ({apt.get('specialty')})"),
        ("Location:", f"{apt.get('area')}, Hyderabad"),
        ("Date & Time:", f"{apt.get('date')} at {apt.get('time')}"),
        ("Token Number:", f"#{apt.get('token_no', 7)}"),
        ("Consultation Fee:", f"₹{apt.get('fee')} (Pay at clinic)")
    ]

    for label, val in details:
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, y, label)
        c.setFont("Helvetica", 12)
        c.drawString(200, y, str(val))
        y -= 30

    verify_url = f"http://localhost:3000/verify/{reference.strip().upper()}"
    qr_img = qrcode.make(verify_url)
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_buf.seek(0)

    qr_reader = ImageReader(qr_buf)
    c.drawImage(qr_reader, width / 2 - 75, y - 180, width=150, height=150)

    c.setFont("Helvetica-Oblique", 10)
    c.setFillColorRGB(0.4, 0.4, 0.4)
    c.drawCentredString(width / 2, y - 200, "Please show this QR pass at the clinic reception desk.")

    c.showPage()
    c.save()
    buf.seek(0)

    return Response(
        content=buf.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="VoiceSathi-Pass-{reference}.pdf"'}
    )

@router.patch("/{reference_or_id}")
def update_appointment(reference_or_id: str, status: Optional[str] = None):
    all_apts = get_all_appointments()
    for apt in all_apts:
        if apt.get("id") == reference_or_id or apt.get("reference", "").lower() == reference_or_id.lower():
            if status:
                apt["status"] = status
                save_appointment(apt)
            return apt
    raise HTTPException(status_code=404, detail="Appointment not found")

@router.delete("/{reference_or_id}")
def cancel_appointment(reference_or_id: str):
    all_apts = get_all_appointments()
    for apt in all_apts:
        if apt.get("id") == reference_or_id or apt.get("reference", "").lower() == reference_or_id.lower():
            apt["status"] = "cancelled"
            save_appointment(apt)
            return {"status": "success", "message": "Appointment cancelled"}
    raise HTTPException(status_code=404, detail="Appointment not found")
