import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.api.appointments import APPOINTMENTS_STORE

client = TestClient(app)

def test_admin_stats_computation():
    # Clear store for clean test
    APPOINTMENTS_STORE.clear()

    # Add 3 bookings in 2 languages
    APPOINTMENTS_STORE.append({
        "id": "apt_t1", "reference": "VS-20261201-1111", "clinic_name": "C1", "doctor": "D1",
        "specialty": "General Physician", "area": "Kukatpally", "date": "2026-12-01", "time": "10:00 AM",
        "fee": 300, "status": "upcoming", "booked_by": "U1", "language": "Telugu", "is_synthetic": False
    })
    APPOINTMENTS_STORE.append({
        "id": "apt_t2", "reference": "VS-20261201-2222", "clinic_name": "C2", "doctor": "D2",
        "specialty": "General Physician", "area": "Kukatpally", "date": "2026-12-01", "time": "10:30 AM",
        "fee": 300, "status": "upcoming", "booked_by": "U2", "language": "Telugu", "is_synthetic": False
    })
    APPOINTMENTS_STORE.append({
        "id": "apt_t3", "reference": "VS-20261201-3333", "clinic_name": "C3", "doctor": "D3",
        "specialty": "Pediatrician", "area": "Ameerpet", "date": "2026-12-01", "time": "11:00 AM",
        "fee": 400, "status": "upcoming", "booked_by": "U3", "language": "Hindi", "is_synthetic": False
    })

    res = client.get("/api/admin/stats?include_synthetic=false")
    assert res.status_code == 200
    data = res.json()
    assert data["total_demo_bookings"] == 3
    assert data["bookings_by_language"]["Telugu"] == 2
    assert data["bookings_by_language"]["Hindi"] == 1
    # Sum must equal total bookings
    assert sum(data["bookings_by_language"].values()) == data["total_demo_bookings"]
