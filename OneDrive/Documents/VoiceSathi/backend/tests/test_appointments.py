import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_unique_references():
    refs = set()
    for i in range(20):
        res = client.post("/api/appointments", json={
            "clinic_id": "clinic_01",
            "clinic_name": "Sample Clinic",
            "doctor": "Dr. Test",
            "specialty": "General Physician",
            "area": "Kukatpally",
            "date": "2026-12-01",
            "time": "10:30 AM",
            "fee": 300,
            "booked_by": "Test User"
        })
        assert res.status_code == 200
        data = res.json()
        ref = data.get("reference")
        assert ref.startswith("VS-")
        assert ref not in refs
        refs.add(ref)
    assert len(refs) == 20
