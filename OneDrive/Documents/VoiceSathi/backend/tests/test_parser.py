import pytest
from backend.app.assistant.parser import parse_intent_and_slots
from backend.app.assistant.safety import check_emergency, check_medical_advice

def test_parser_telugu():
    res = parse_intent_and_slots("Naaku repu morning general doctor kavali, Kukatpally lo", "te")
    assert res["slots"].get("specialty") == "General Physician"
    assert res["slots"].get("area") == "Kukatpally"
    assert "date" in res["slots"]
    assert res["slots"].get("time_of_day") == "Morning"

def test_parser_hindi():
    res = parse_intent_and_slots("kal subah Kukatpally mein general doctor chahiye", "hi")
    assert res["slots"].get("specialty") == "General Physician"
    assert res["slots"].get("area") == "Kukatpally"
    assert res["slots"].get("time_of_day") == "Morning"

def test_parser_tamil():
    res = parse_intent_and_slots("naalai kaalai general doctor venum", "ta")
    assert res["slots"].get("specialty") == "General Physician"
    assert res["slots"].get("time_of_day") == "Morning"

def test_parser_english():
    res = parse_intent_and_slots("tomorrow morning general doctor appointment in Ameerpet", "en")
    assert res["slots"].get("specialty") == "General Physician"
    assert res["slots"].get("area") == "Ameerpet"
    assert res["slots"].get("time_of_day") == "Morning"

def test_emergency_detection():
    assert check_emergency("gunde noppi vastundi") == True
    assert check_emergency("chest pain and can't breathe") == True
    assert check_emergency("nenju vali") == True
    assert check_emergency("general doctor kavali") == False

def test_medical_advice_detection():
    assert check_medical_advice("which tablet for fever?") == True
    assert check_medical_advice("general doctor kavali") == False
