import io
import qrcode
from fastapi import APIRouter, HTTPException, Response
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen.canvas import Canvas
from backend.app.api.appointments import APPOINTMENTS_STORE

router = APIRouter(prefix="/appointments", tags=["qr-pass"])

def find_appointment(reference: str):
    for apt in APPOINTMENTS_STORE:
        if apt["reference"].lower() == reference.lower():
            return apt
    return {
        "reference": reference,
        "clinic_name": "Sample - Sri Sai Family Clinic",
        "doctor": "Dr. Ramesh Babu",
        "specialty": "General Physician",
        "area": "Kukatpally",
        "date": "2026-12-01",
        "time": "10:30 AM",
        "fee": 300,
        "booked_by": "Lakshmamma",
        "token_no": 7
    }

@router.get("/{reference}/qr.png")
def get_appointment_qr(reference: str):
    verify_url = f"http://localhost:3000/verify/{reference}"
    img = qrcode.make(verify_url)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return Response(content=buf.getvalue(), media_type="image/png")

@router.get("/{reference}/pass.png")
def get_appointment_pass_png(reference: str):
    apt = find_appointment(reference)

    width, height = 600, 850
    image = Image.new("RGB", (width, height), color=(245, 249, 252))
    draw = ImageDraw.Draw(image)

    # Header box
    draw.rectangle([0, 0, width, 120], fill=(16, 42, 67))
    draw.text((30, 30), "VoiceSathi Visit Pass", fill=(255, 255, 255))
    draw.text((30, 70), "DEMO PASS - SAMPLE CLINIC", fill=(34, 211, 238))

    # Details box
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

    # QR Code
    verify_url = f"http://localhost:3000/verify/{reference}"
    qr_img = qrcode.make(verify_url).resize((160, 160))
    image.paste(qr_img, (width // 2 - 80, 570))

    draw.text((width // 2 - 110, 760), "Show at reception desk / Scan QR", fill=(120, 130, 140))

    buf = io.BytesIO()
    image.save(buf, format="PNG")
    buf.seek(0)

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": f'attachment; filename="VoiceSathi-Pass-{reference}.png"'}
    )

@router.get("/{reference}/pass.pdf")
def get_appointment_pass_pdf(reference: str):
    apt = find_appointment(reference)
    buf = io.BytesIO()

    c = Canvas(buf, pagesize=letter)
    width, height = letter

    # Header background
    c.setFillColorRGB(0.06, 0.16, 0.26)
    c.rect(0, height - 120, width, 120, fill=1, stroke=0)

    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 24)
    c.drawString(50, height - 50, "VoiceSathi Visit Pass")

    c.setFillColorRGB(0.13, 0.83, 0.93)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, height - 85, "DEMO PASS - SAMPLE CLINIC")

    # Details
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

    # Generate QR Code image in memory and draw onto PDF canvas
    verify_url = f"http://localhost:3000/verify/{reference}"
    qr_img = qrcode.make(verify_url)
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_buf.seek(0)

    from reportlab.lib.utils import ImageReader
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
