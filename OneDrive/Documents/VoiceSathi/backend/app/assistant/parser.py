import re
from datetime import datetime, timedelta

SPECIALTIES = {
    "General Physician": [
        "general doctor", "gp", "jwaram doctor", "sadharana doctor", "samanya doctor", "pothu maruthuvar",
        "general physician", "family doctor", "general"
    ],
    "Pediatrician": [
        "pillala doctor", "bachchon ka doctor", "kuzhandhai doctor", "pediatrician", "children doctor", "child"
    ],
    "Dentist": [
        "pallu doctor", "daant", "pal doctor", "dentist", "dental", "teeth"
    ],
    "Eye": [
        "kanti doctor", "aankh", "kann doctor", "eye doctor", "ophthalmologist", "eye"
    ],
    "Ortho": [
        "emukala doctor", "haddi", "elumbu doctor", "orthopedic", "ortho", "bone"
    ],
    "Gynecologist": [
        "mahila doctor", "ladies doctor", "gynecologist", "women", "gynaec"
    ],
    "ENT": [
        "ent", "chevi", "mooku", "gontu", "kan", "nak", "gala"
    ],
    "Cardiologist": [
        "heart doctor", "cardiologist", "dil doctor", "hrudaya"
    ],
    "Dermatologist": [
        "skin doctor", "dermatologist", "chamdi doctor"
    ]
}

AREAS = [
    "Kukatpally", "Ameerpet", "Secunderabad", "Dilsukhnagar", "LB Nagar",
    "Gachibowli", "Madhapur", "Miyapur", "Uppal", "Mehdipatnam", "Begumpet", "Kondapur"
]

YES_WORDS = ["avunu", "haa", "haan", "aamaam", "yes", "sari", "theek hai", "ok", "correct aa"]
NO_WORDS = ["kaadu", "vaddu", "nahi", "illa", "no", "rehne do"]

def parse_intent_and_slots(text: str, language: str = "en") -> dict:
    if not text:
        return {
            "intent": "out_of_scope",
            "slots": {},
            "confidence": {},
            "missing_slots": ["specialty", "area", "date", "time"]
        }

    lower = text.lower()

    # Intent detection
    intent = "find_clinic"
    if any(w in lower for w in ["book", "kavali", "chahiye", "venum", "appointment"]):
        intent = "book_appointment"
    elif any(w in lower for w in ["cancel", "vaddu", "rehne do"]):
        intent = "cancel"
    elif any(w in lower for w in ["repeat", "malli", "phir se"]):
        intent = "repeat"
    elif any(w in lower for w in ["help", "sahayam"]):
        intent = "help"

    slots = {}
    confidence = {}

    # Specialty
    for spec, keywords in SPECIALTIES.items():
        if any(kw in lower for kw in keywords):
            slots["specialty"] = spec
            confidence["specialty"] = 0.95
            break

    # Area / Location
    for area in AREAS:
        if area.lower() in lower:
            slots["area"] = area
            confidence["area"] = 0.95
            break

    # Date resolution
    today = datetime.now()
    if any(w in lower for w in ["ivala", "eeroju", "aaj", "inniki", "today"]):
        slots["date"] = today.strftime("%Y-%m-%d")
        confidence["date"] = 0.99
    elif any(w in lower for w in ["repu", "kal", "naalai", "tomorrow"]):
        tomorrow = today + timedelta(days=1)
        slots["date"] = tomorrow.strftime("%Y-%m-%d")
        confidence["date"] = 0.99
    elif any(w in lower for w in ["ellundi", "parson", "day after"]):
        day_after = today + timedelta(days=2)
        slots["date"] = day_after.strftime("%Y-%m-%d")
        confidence["date"] = 0.95
    else:
        # Default to tomorrow if booking intent
        if intent == "book_appointment":
            tomorrow = today + timedelta(days=1)
            slots["date"] = tomorrow.strftime("%Y-%m-%d")
            confidence["date"] = 0.70

    # Time of day
    if any(w in lower for w in ["udayam", "subah", "kaalai", "morning"]):
        slots["time_of_day"] = "Morning"
        confidence["time_of_day"] = 0.90
    elif any(w in lower for w in ["madhyahnam", "dopahar", "madhiyam", "afternoon"]):
        slots["time_of_day"] = "Afternoon"
        confidence["time_of_day"] = 0.90
    elif any(w in lower for w in ["sayantram", "shaam", "saayangaalam", "evening"]):
        slots["time_of_day"] = "Evening"
        confidence["time_of_day"] = 0.90

    # Specific time match e.g. 10:30, 10:00
    time_match = re.search(r'\d{1,2}:\d{2}', lower)
    if time_match:
        slots["time"] = time_match.group()
        confidence["time"] = 0.95

    # Selection / Yes / No
    if any(w in lower for w in YES_WORDS):
        slots["confirmation"] = True
    elif any(w in lower for w in NO_WORDS):
        slots["confirmation"] = False

    selection_match = re.search(r'\b(first|second|third|1|2|3|modatidi|pehla|mudhal)\b', lower)
    if selection_match:
        val = selection_match.group(1)
        mapping = {"first": 1, "modatidi": 1, "pehla": 1, "mudhal": 1, "1": 1, "second": 2, "2": 2, "third": 3, "3": 3}
        slots["selection"] = mapping.get(val, 1)

    required = ["specialty", "area", "date"]
    missing = [r for r in required if r not in slots]

    return {
        "intent": intent,
        "slots": slots,
        "confidence": confidence,
        "missing_slots": missing
    }
