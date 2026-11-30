import uuid
from datetime import datetime
from backend.app.assistant.parser import parse_intent_and_slots
from backend.app.assistant.safety import check_emergency, check_medical_advice

SESSIONS = {}

TRANSLATIONS = {
    "te": {
        "greeting": "Namaste! నమస్కారం! ఆరోగ్య సేవలకు స్వాగతం.",
        "ask_lang": "దయచేసి మీ భాషను ఎంచుకోండి.",
        "ask_details": "దయచేసి మీకు ఏ డాక్టర్ కావాలి మరియు ఏ ప్రాంతంలో కావాలో చెప్పండి (ఉదాహరణకు: Kukatpally lo general doctor).",
        "missing_spec": "మీకు ఏ రకమైన డాక్టర్ కావాలో దయచేసి చెప్పండి (ఉదా: General doctor, Pedriatrician).",
        "missing_area": "ఏ ప్రాంతంలో (Area) కావాలో దయచేసి చెప్పండి.",
        "clinics_found": "మీ కోసం 3 క్లినిక్‌లు కనుగొనబడ్డాయి. మొదటిది ఎంచుకోవడానికి 'first' అనండి.",
        "read_back": "క్లినిక్: {clinic}, డాక్టర్: {doctor}, తేదీ: {date}, సమయం: {time}, ఫీజు: ₹{fee}. ఇది సరియైనదా? అవును లేదా కాదు అనండి.",
        "booked": "మీ అపాయింట్మెంట్ విజయవంతంగా బుక్ చేయబడింది! రిఫరెన్స్ నంబర్: {ref}.",
        "cancelled": "బుకింగ్ రద్దు చేయబడింది.",
        "emergency": "ఇది అత్యవసర పరిస్థితి కావచ్చు. వెంటనే 108 (అంబులెన్స్) లేదా 112 కి కాల్ చేయండి.",
        "medical_warning": "వాయిస్‌సాథ్ వైద్య సలహా ఇవ్వదు. దయచేసి డాక్టర్ అపాయింట్మెంట్ బుక్ చేసుకోండి."
    },
    "hi": {
        "greeting": "Namaste! नमस्ते! वॉइससाथी में आपका स्वागत है।",
        "ask_lang": "कृपया अपनी भाषा चुनें।",
        "ask_details": "कृपया बताएं कि आपको किस डॉक्टर और किस क्षेत्र में चाहिए (जैसे: Kukatpally mein general doctor).",
        "missing_spec": "कृपया डॉक्टर का प्रकार बताएं।",
        "missing_area": "कृपया क्षेत्र (Area) बताएं।",
        "clinics_found": "आपके लिए 3 क्लीनिक मिले हैं। पहला चुनने के लिए 'first' कहें।",
        "read_back": "क्लीनिक: {clinic}, डॉक्टर: {doctor}, तारीख: {date}, समय: {time}, फीस: ₹{fee}. क्या यह सही है? हाँ या ना कहें।",
        "booked": "आपकी अपॉइंटमेंट बुक हो गई है! संदर्भ संख्या: {ref}.",
        "cancelled": "बुकिंग रद्द कर दी गई है।",
        "emergency": "यह एक आपातकाल हो सकता है। तुरंत 108 (एम्बुलेंस) या 112 पर कॉल करें।",
        "medical_warning": "वॉइससाथी चिकित्सा सलाह नहीं देता है। कृपया डॉक्टर की नियुक्ति बुक करें।"
    },
    "ta": {
        "greeting": "Namaste! வணக்கம்! VoiceSathi-க்கு வரவேற்கிறோம்.",
        "ask_lang": "தயவுசெய்து உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்.",
        "ask_details": "உங்களுக்கு எந்த மருத்துவர் மற்றும் எந்த பகுதியில் வேண்டும் என்று கூறுங்கள்.",
        "missing_spec": "தயவுசெய்து மருத்துவரின் வகையைக் கூறுங்கள்.",
        "missing_area": "தயவுசெய்து பகுதியைக் (Area) கூறுங்கள்.",
        "clinics_found": "3 மருத்துவமனைகள் கண்டறியப்பட்டன.",
        "read_back": "மருத்துவமனை: {clinic}, மருத்துவர்: {doctor}, தேதி: {date}, நேரம்: {time}, கட்டணம்: ₹{fee}. இது சரியா? ஆம் அல்லது இல்லை.",
        "booked": "உங்கள் சந்திப்பு வெற்றிகரமாக முன்பதிவு செய்யப்பட்டது! குறிப்பு எண்: {ref}.",
        "cancelled": "முன்பதிவு ரத்து చేయబడింది.",
        "emergency": "இது அவசரநிலையாக இருக்கலாம். உடனே 108 அல்லது 112 ஐ அழைக்கவும்.",
        "medical_warning": "VoiceSathi மருத்துவ ஆலோசனை வழங்காது."
    },
    "en": {
        "greeting": "Namaste! Welcome to VoiceSathi.",
        "ask_lang": "Please select your language.",
        "ask_details": "Please tell me which doctor and area you need (e.g. General doctor in Kukatpally).",
        "missing_spec": "Please tell me which medical specialty you need.",
        "missing_area": "Please tell me which area/location you prefer.",
        "clinics_found": "Found matching clinics for you. Say 'first' to select.",
        "read_back": "Clinic: {clinic}, Doctor: {doctor}, Date: {date}, Time: {time}, Fee: ₹{fee}. Is this correct? Say Yes or No.",
        "booked": "Your appointment is successfully booked! Reference number: {ref}.",
        "cancelled": "Booking cancelled.",
        "emergency": "This may be an emergency. Call 108 (ambulance) or 112 now.",
        "medical_warning": "VoiceSathi cannot give medical advice. Please book a doctor appointment."
    }
}

def get_session(session_id: str):
    if session_id not in SESSIONS:
        SESSIONS[session_id] = {
            "session_id": session_id,
            "state": "GREETING",
            "language": "en",
            "slots": {},
            "selected_clinic": None,
            "selected_slot": None,
            "clinics": []
        }
    return SESSIONS[session_id]

def process_message(session_id: str, language: str, text: str, clinics_db: list) -> dict:
    session = get_session(session_id)
    if language in TRANSLATIONS:
        session["language"] = language

    lang = session["language"]
    t = TRANSLATIONS.get(lang, TRANSLATIONS["en"])

    # Safety checks
    if check_emergency(text):
        session["state"] = "EMERGENCY"
        return {
            "state": "EMERGENCY",
            "reply": t["emergency"],
            "slots": session["slots"],
            "ui_payload": {"type": "emergency"}
        }

    if check_medical_advice(text):
        return {
            "state": session["state"],
            "reply": t["medical_warning"],
            "slots": session["slots"],
            "ui_payload": {"type": "medical_warning"}
        }

    parsed = parse_intent_and_slots(text, lang)
    intent = parsed["intent"]
    new_slots = parsed["slots"]

    if intent == "cancel":
        session["state"] = "CANCELLED"
        return {
            "state": "CANCELLED",
            "reply": t["cancelled"],
            "slots": session["slots"],
            "ui_payload": {"type": "cancelled"}
        }

    # Update slots
    for k, v in new_slots.items():
        if k != "confirmation":
            session["slots"][k] = v

    state = session["state"]

    if state == "GREETING":
        session["state"] = "COLLECTING"
        return {
            "state": "COLLECTING",
            "reply": t["ask_details"],
            "slots": session["slots"],
            "ui_payload": {"type": "collecting"}
        }

    elif state == "COLLECTING":
        missing = parsed["missing_slots"]
        if "specialty" in missing:
            return {
                "state": "COLLECTING",
                "reply": t["missing_spec"],
                "slots": session["slots"],
                "ui_payload": {"type": "collecting", "missing": "specialty"}
            }
        if "area" in missing:
            return {
                "state": "COLLECTING",
                "reply": t["missing_area"],
                "slots": session["slots"],
                "ui_payload": {"type": "collecting", "missing": "area"}
            }

        # Find matching clinics
        spec = session["slots"].get("specialty")
        area = session["slots"].get("area")
        matched = [c for c in clinics_db if (not spec or c["specialty"].lower() == spec.lower()) and (not area or c["area"].lower() == area.lower())]
        if not matched:
            matched = clinics_db[:3] # fallback to top 3

        session["clinics"] = matched[:3]
        session["state"] = "SHOWING_CLINICS"
        return {
            "state": "SHOWING_CLINICS",
            "reply": t["clinics_found"],
            "slots": session["slots"],
            "ui_payload": {"type": "clinics", "clinics": session["clinics"]}
        }

    elif state == "SHOWING_CLINICS":
        sel = new_slots.get("selection", 1)
        if session["clinics"] and 1 <= sel <= len(session["clinics"]):
            session["selected_clinic"] = session["clinics"][sel - 1]
            session["selected_slot"] = "10:30 AM"
            session["state"] = "READ_BACK"
            c = session["selected_clinic"]
            reply = t["read_back"].format(
                clinic=c["name"],
                doctor=c["doctor"],
                date=session["slots"].get("date", "Tomorrow"),
                time=session["selected_slot"],
                fee=c["fee"]
            )
            return {
                "state": "READ_BACK",
                "reply": reply,
                "slots": session["slots"],
                "ui_payload": {"type": "read_back", "clinic": c, "slot": session["selected_slot"]}
            }

    elif state == "READ_BACK":
        conf = new_slots.get("confirmation")
        if conf is True:
            session["state"] = "BOOKED"
            ref = "VS-" + datetime.now().strftime("%Y%m%d") + "-" + str(uuid.uuid4())[:4].upper()
            session["reference"] = ref
            c = session["selected_clinic"]
            reply = t["booked"].format(ref=ref)
            return {
                "state": "BOOKED",
                "reply": reply,
                "slots": session["slots"],
                "ui_payload": {"type": "booked", "reference": ref, "clinic": c}
            }
        elif conf is False:
            session["state"] = "COLLECTING"
            return {
                "state": "COLLECTING",
                "reply": "Let's change the details. What would you like to change?",
                "slots": session["slots"],
                "ui_payload": {"type": "collecting"}
            }

    return {
        "state": session["state"],
        "reply": t["ask_details"],
        "slots": session["slots"],
        "ui_payload": {"type": "collecting"}
    }
