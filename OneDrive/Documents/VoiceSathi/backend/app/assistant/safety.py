import re

EMERGENCY_KEYWORDS = [
    # Telugu
    "gunde noppi", "shwaasa", "oopiraadadam ledu", "asruvu", "pachi", "pramanam", "aatmahatya", "raktham", "accident",
    # Hindi
    "chhaati mein dard", "saans nahi", "behosh", "khoon", "aatmahatya", "accident", "heart attack", "sans nahi aa rahi",
    # Tamil
    "nenju vali", "mochu", "raghtham", "vazhi", "accident", "suicide",
    # English
    "chest pain", "can't breathe", "cannot breathe", "unconscious", "heavy bleeding", "accident", "suicide", "heart attack"
]

MEDICAL_ADVICE_KEYWORDS = [
    "tablet", "medicine", "mandi", "goli", "marundhu", "cure", "diagnosis", "what disease", "which syrup"
]

def check_emergency(text: str) -> bool:
    if not text:
        return False
    lower = text.lower()
    for kw in EMERGENCY_KEYWORDS:
        if kw in lower:
            return True
    return False

def check_medical_advice(text: str) -> bool:
    if not text:
        return False
    lower = text.lower()
    for kw in MEDICAL_ADVICE_KEYWORDS:
        if kw in lower:
            return True
    return False
