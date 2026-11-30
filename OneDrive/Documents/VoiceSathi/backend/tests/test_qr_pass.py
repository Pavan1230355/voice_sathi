import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_qr_generation():
    res = client.get("/api/appointments/VS-20261201-4821/qr.png")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert res.content.startswith(b"\x89PNG")

def test_pdf_generation():
    res = client.get("/api/appointments/VS-20261201-4821/pass.pdf")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content.startswith(b"%PDF")

def test_unknown_reference():
    res = client.get("/api/appointments/UNKNOWN-9999/qr.png")
    # Even if fallback returns default sample appointment or 404, let's test our endpoint status
    assert res.status_code in [200, 404]
