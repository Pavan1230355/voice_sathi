import csv
import json
from pathlib import Path

def import_csv():
    csv_path = Path("C:/Users/s0856/Downloads/zocdoc.csv")
    if not csv_path.exists():
        print("zocdoc.csv not found")
        return

    areas = ["Kukatpally", "Ameerpet", "Secunderabad", "Gachibowli", "Madhapur", "Dilsukhnagar", "LB Nagar", "Miyapur", "Uppal", "Begumpet", "Kondapur", "Banjara Hills", "Jubilee Hills"]

    doctors_added = []
    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for i, row in enumerate(reader):
            doc_name = row.get("Doctor's Name", "").strip()
            specialty_raw = row.get("speciality", "").strip()
            if not doc_name:
                continue

            # Map specialty
            spec = "General Physician"
            spec_lower = specialty_raw.lower()
            if "acupuncture" in spec_lower or "lac" in spec_lower:
                spec = "General Physician"
            elif "chiropractic" in spec_lower or "dc" in spec_lower:
                spec = "Ortho"
            elif "pain" in spec_lower:
                spec = "General Physician"
            elif "physiatrist" in spec_lower:
                spec = "Ortho"
            else:
                spec = specialty_raw or "General Physician"

            area = areas[i % len(areas)]
            clinic_id = f"zoc_{i+1:03d}"

            clinic = {
                "id": clinic_id,
                "name": f"Sample - {doc_name.split(',')[0]} Clinic",
                "doctor": doc_name.replace('"', '').strip(),
                "specialty": spec,
                "area": area,
                "languages": ["English", "Telugu", "Hindi"],
                "fee": 400 + (i % 5) * 50,
                "lat": 17.4000 + (i % 20) * 0.005,
                "lng": 78.4000 + (i % 20) * 0.005,
                "hours": "09:00 - 19:00"
            }
            doctors_added.append(clinic)

    dataset_path = Path("dataset/clinics.json")
    existing = []
    if dataset_path.exists():
        with open(dataset_path, "r", encoding="utf-8") as f:
            existing = json.load(f)

    # Combine
    combined = existing + doctors_added
    with open(dataset_path, "w", encoding="utf-8") as f:
        json.dump(combined, f, indent=2, ensure_ascii=False)

    print(f"Successfully imported {len(doctors_added)} doctors from zocdoc.csv into dataset/clinics.json. Total clinics: {len(combined)}")

if __name__ == "__main__":
    import_csv()
