import os
import json
from pathlib import Path
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "voicesathi")

class Database:
    client = None
    db = None
    use_fallback = False
    memory_store = {
        "clinics": [],
        "users": [],
        "appointments": [],
        "reminders": [],
        "sessions": [],
        "events": [],
        "feedback": []
    }

db_instance = Database()

def init_db():
    try:
        db_instance.client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=2000)
        db_instance.client.admin.command('ping')
        db_instance.db = db_instance.client[DB_NAME]
        db_instance.use_fallback = False
        print("Connected to MongoDB successfully.")
    except (ConnectionFailure, Exception) as e:
        print(f"MongoDB connection failed ({e}). Falling back to in-memory JSON store.")
        db_instance.use_fallback = True
        load_fallback_data()

def load_fallback_data():
    dataset_path = Path(__file__).parent.parent.parent.parent / "dataset" / "clinics.json"
    if dataset_path.exists():
        with open(dataset_path, "r", encoding="utf-8") as f:
            db_instance.memory_store["clinics"] = json.load(f)
    else:
        db_instance.memory_store["clinics"] = []

def get_db():
    if db_instance.use_fallback:
        return db_instance.memory_store
    return db_instance.db
