import os
import json
import time
from datetime import datetime

import schedule
import pandas as pd
import requests_cache
from dotenv import load_dotenv
from retry_requests import retry
import openmeteo_requests
import pika
import pytz

load_dotenv()

LATITUDE = float(os.getenv("LATITUDE", "-23.55"))
LONGITUDE = float(os.getenv("LONGITUDE", "-46.63"))
LOCATION_NAME = os.getenv("LOCATION_NAME", "Sao Paulo, BR")

INTERVAL_MINUTES = int(os.getenv("INTERVAL_MINUTES", "60"))
TIMEZONE = os.getenv("TIMEZONE", "America/Sao_Paulo")

RABBITMQ_URL = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
QUEUE_NAME = os.getenv("QUEUE_NAME", "weather-data")

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

_cache_session = requests_cache.CachedSession(".cache", expire_after=300)
_retry_session = retry(_cache_session, retries=5, backoff_factor=0.2)
_openmeteo = openmeteo_requests.Client(session=_retry_session)


def fetch_weather_from_open_meteo():
    params = {
        "latitude": LATITUDE,
        "longitude": LONGITUDE,
        "hourly": [
            "temperature_2m",
            "relative_humidity_2m",
            "wind_speed_10m",
            "precipitation_probability",
            "precipitation",
            "cloud_cover",
        ],
        "timezone": TIMEZONE,
    }

    responses = _openmeteo.weather_api(OPEN_METEO_URL, params=params)
    response = responses[0]

    hourly = response.Hourly()

    hourly_temperature_2m = hourly.Variables(0).ValuesAsNumpy()
    hourly_relative_humidity_2m = hourly.Variables(1).ValuesAsNumpy()
    hourly_wind_speed_10m = hourly.Variables(2).ValuesAsNumpy()
    hourly_precip_prob = hourly.Variables(3).ValuesAsNumpy()
    hourly_precip = hourly.Variables(4).ValuesAsNumpy()
    hourly_clouds = hourly.Variables(5).ValuesAsNumpy()

    dates = pd.date_range(
        start=pd.to_datetime(hourly.Time(), unit="s", utc=True),
        end=pd.to_datetime(hourly.TimeEnd(), unit="s", utc=True),
        freq=pd.Timedelta(seconds=hourly.Interval()),
        inclusive="left",
    )

    idx = 0
    tz = pytz.timezone(TIMEZONE)
    timestamp = datetime.now(tz).isoformat()

    temperature = float(hourly_temperature_2m[idx])
    humidity = float(hourly_relative_humidity_2m[idx])
    wind_speed = float(hourly_wind_speed_10m[idx])
    precip_prob = float(hourly_precip_prob[idx])
    precip = float(hourly_precip[idx])
    clouds = float(hourly_clouds[idx])

    normalized = {
        "location": LOCATION_NAME,
        "timestamp": timestamp,
        "temperature": temperature,
        "humidity": humidity,
        "wind_speed": wind_speed,
        "clouds": clouds,
        "rain_probability": precip_prob / 100.0,
        "rain_amount": precip,
    }

    return normalized


def send_to_queue(message: dict):
    params = pika.URLParameters(RABBITMQ_URL)
    connection = pika.BlockingConnection(params)
    channel = connection.channel()

    channel.queue_declare(queue=QUEUE_NAME, durable=True)

    body = json.dumps(message, ensure_ascii=False)
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_NAME,
        body=body.encode("utf-8"),
        properties=pika.BasicProperties(
            delivery_mode=2,
            content_type="application/json; charset=utf-8",
        ),
    )

    print(f"[{datetime.now().isoformat()}] Sent to RabbitMQ queue '{QUEUE_NAME}'")
    connection.close()


def job():
    try:
        weather = fetch_weather_from_open_meteo()

        print(f"[{datetime.now().isoformat()}] Weather data:")
        print(json.dumps(weather, ensure_ascii=False, indent=2))

        send_to_queue(weather)
    except Exception as e:
        print(f"[ERROR] Failed to collect/send weather data: {e}")


def main():
    print(
        f"Starting Open-Meteo collector for '{LOCATION_NAME}' "
        f"({LATITUDE}, {LONGITUDE}) every {INTERVAL_MINUTES} minutes..."
    )

    job()
    schedule.every(INTERVAL_MINUTES).minutes.do(job)

    try:
        while True:
            schedule.run_pending()
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[INFO] Collector stopped by user.")


if __name__ == "__main__":
    main()