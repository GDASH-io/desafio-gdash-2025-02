from app.core.database import db

collection = db["weather_logs"]


def save_weather(data: dict):
    collection.insert_one(data)


def list_weather():
    return list(collection.find({}, {"_id": 0}))
