from app.core.redis_client import redis_client
from app.services.weather_cache import WeatherCache
import json
import time


def start_consumer():
    cache = WeatherCache()

    while True:
        data = redis_client.blpop("weather_queue", timeout=5)
        if data:
            _, message = data
            weather = json.loads(message)
            cache.save_weather(weather)
            print("[Consumer] Salvo:", weather)

        time.sleep(1)


if __name__ == "__main__":
    start_consumer()
