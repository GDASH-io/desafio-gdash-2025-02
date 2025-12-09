import json
import os
import time
from datetime import datetime, timezone

import pika
import requests

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
CITY = os.getenv("CITY", "Araci,BR")
OPENWEATHER_API_URL = os.getenv("OPENWEATHER_API_URL", "https://api.openweathermap.org/data/2.5")
RABBITMQ_URI = os.getenv("RABBITMQ_URI") or os.getenv("RABBIT_URL", "amqp://guest:guest@rabbitmq:5672/")
QUEUE_NAME = os.getenv("QUEUE_NAME", "weather_data")
INTERVAL_SECONDS = int(os.getenv("INTERVAL_SECONDS", "3600"))
OUTPUT_FILE = os.getenv("OUTPUT_FILE", "weather_data.json")


def fetch_weather() -> dict | None:
    if not OPENWEATHER_API_KEY:
        print("OPENWEATHER_API_KEY not configured, skipping iteration")
        return None

    url = f"{OPENWEATHER_API_URL}/weather"
    params = {
        "q": CITY,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
        "lang": "pt_br",
    }
    response = requests.get(url, params=params, timeout=10)
    response.raise_for_status()
    data = response.json()

    main = data.get("main", {})
    wind = data.get("wind", {})
    weather_list = data.get("weather") or [{}]
    weather = weather_list[0] if isinstance(weather_list, list) else weather_list

    rain = data.get("rain", {}) or {}
    rain_prob = rain.get("1h") or rain.get("3h")

    payload = {
        "location": CITY,
        "temperature": main.get("temp"),
        "humidity": main.get("humidity"),
        "windSpeed": wind.get("speed"),
        "condition": weather.get("description"),
        "rainProbability": rain_prob,
        "observedAt": datetime.now(timezone.utc).isoformat(),
    }
    return payload


def get_connection() -> pika.BlockingConnection:
    params = pika.URLParameters(RABBITMQ_URI)
    return pika.BlockingConnection(params)


def publish_to_queue(message: dict) -> None:
    connection = get_connection()
    channel = connection.channel()
    channel.queue_declare(queue=QUEUE_NAME, durable=True)
    body = json.dumps(message, ensure_ascii=False).encode("utf-8")
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_NAME,
        body=body,
        properties=pika.BasicProperties(
            delivery_mode=2,
            content_type="application/json",
        ),
    )
    connection.close()


def append_to_file(message: dict) -> None:
    record = json.dumps(message, ensure_ascii=False)
    with open(OUTPUT_FILE, "a", encoding="utf-8") as f:
        f.write(record + "\n")


def run() -> None:
    print("Collector started")
    while True:
        try:
            payload = fetch_weather()
            if payload is None:
                time.sleep(INTERVAL_SECONDS)
                continue
            append_to_file(payload)
            publish_to_queue(payload)
            print(f"Published weather payload: {payload}")
        except Exception as exc:  # noqa: BLE001
            print(f"Error during collection cycle: {exc}")
        time.sleep(INTERVAL_SECONDS)


if __name__ == "__main__":
    run()
