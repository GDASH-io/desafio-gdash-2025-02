import json
import pandas as pd
import openmeteo_requests
import requests_cache
from retry_requests import retry
import pika
from datetime import datetime

from models import CurrentWeather, HourlyWeather, DailyWeather, WeatherResponse

cache_session = requests_cache.CachedSession('.cache', expire_after=3600)
retry_session = retry(cache_session, retries=5, backoff_factor=0.2)

client = openmeteo_requests.Client(session=retry_session)


def publish_to_queue(payload: dict):
    try:
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(host="rabbitmq")
        )
        channel = connection.channel()

        channel.queue_declare(queue="weather_queue", durable=True)

        channel.basic_publish(
            exchange="",
            routing_key="weather_queue",
            body=json.dumps(payload),
            properties=pika.BasicProperties(delivery_mode=2)  
        )

        connection.close()

    except Exception as e:
        print(f"[ERRO] Falha ao enviar para o RabbitMQ: {e}")


def fetch_weather(latitude: float, longitude: float) -> WeatherResponse:

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": ["temperature_2m_max", "temperature_2m_min",
                  "apparent_temperature_min", "apparent_temperature_max",
                  "wind_speed_10m_max"],
        "hourly": ["temperature_2m", "relative_humidity_2m", "apparent_temperature",
                   "rain", "precipitation_probability", "dew_point_2m",
                   "surface_pressure", "wind_speed_10m", "wind_speed_80m",
                   "cloud_cover_high"],
        "current": ["temperature_2m", "relative_humidity_2m", "apparent_temperature",
                    "wind_speed_10m", "rain"],
        "timezone": "America/Sao_Paulo",
        "past_days": 3
    }

    response = client.weather_api("https://api.open-meteo.com/v1/forecast", params)[0]

    curr = response.Current()
    curr_time = pd.to_datetime(curr.Time(), unit="s", utc=True).tz_convert("America/Sao_Paulo")
    current = CurrentWeather(
        time=curr_time.strftime("%Y-%m-%d %H:%M:%S"),
        temperature_2m=curr.Variables(0).Value(),
        relative_humidity_2m=curr.Variables(1).Value(),
        apparent_temperature=curr.Variables(2).Value(),
        wind_speed_10m=curr.Variables(3).Value(),
        rain=curr.Variables(4).Value(),
    )

    hourly = response.Hourly()

    hourly_start = pd.to_datetime(hourly.Time(), unit="s", utc=True).tz_convert("America/Sao_Paulo")
    hourly_end = pd.to_datetime(hourly.TimeEnd(), unit="s", utc=True).tz_convert("America/Sao_Paulo")

    hourly_dates = pd.date_range(
        start=hourly_start,
        end=hourly_end,
        freq=pd.Timedelta(seconds=hourly.Interval()),
        inclusive="left"
    ).strftime("%Y-%m-%d %H:%M:%S").tolist()

    hourly_data = HourlyWeather(
        date=hourly_dates,
        temperature_2m=hourly.Variables(0).ValuesAsNumpy().tolist(),
        relative_humidity_2m=hourly.Variables(1).ValuesAsNumpy().tolist(),
        apparent_temperature=hourly.Variables(2).ValuesAsNumpy().tolist(),
        rain=hourly.Variables(3).ValuesAsNumpy().tolist(),
        precipitation_probability=hourly.Variables(4).ValuesAsNumpy().tolist(),
        dew_point_2m=hourly.Variables(5).ValuesAsNumpy().tolist(),
        surface_pressure=hourly.Variables(6).ValuesAsNumpy().tolist(),
        wind_speed_10m=hourly.Variables(7).ValuesAsNumpy().tolist(),
        wind_speed_80m=hourly.Variables(8).ValuesAsNumpy().tolist(),
        cloud_cover_high=hourly.Variables(9).ValuesAsNumpy().tolist(),
    )

    daily = response.Daily()

    daily_start = pd.to_datetime(daily.Time(), unit="s", utc=True).tz_convert("America/Sao_Paulo")
    daily_end = pd.to_datetime(daily.TimeEnd(), unit="s", utc=True).tz_convert("America/Sao_Paulo")

    daily_dates = pd.date_range(
        start=daily_start,
        end=daily_end,
        freq=pd.Timedelta(seconds=daily.Interval()),
        inclusive="left"
    ).strftime("%Y-%m-%d").tolist()

    daily_data = DailyWeather(
        date=daily_dates,
        temperature_2m_max=daily.Variables(0).ValuesAsNumpy().tolist(),
        temperature_2m_min=daily.Variables(1).ValuesAsNumpy().tolist(),
        apparent_temperature_min=daily.Variables(2).ValuesAsNumpy().tolist(),
        apparent_temperature_max=daily.Variables(3).ValuesAsNumpy().tolist(),
        wind_speed_10m_max=daily.Variables(4).ValuesAsNumpy().tolist(),
    )

    weather_response = WeatherResponse(
        latitude=response.Latitude(),
        longitude=response.Longitude(),
        elevation=response.Elevation(),
        timezone=response.Timezone(),
        utc_offset_seconds=response.UtcOffsetSeconds(),
        current=current,
        hourly=hourly_data,
        daily=daily_data,
    )

    timestamp_br = pd.Timestamp.now(tz="America/Sao_Paulo").isoformat()

    payload = {
        "timestamp": timestamp_br,
        "latitude": weather_response.latitude,
        "longitude": weather_response.longitude,
        "current": weather_response.current.model_dump(),
        "hourly": weather_response.hourly.model_dump(),
        "daily": weather_response.daily.model_dump(),
    }

    publish_to_queue(payload)

    return weather_response