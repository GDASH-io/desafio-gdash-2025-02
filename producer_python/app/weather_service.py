import requests
import requests_cache
from retry_requests import retry

from .config import WEATHER_API_URL

class WeatherService:
    def fetch_weather(self):
        cache_session = requests_cache.CachedSession('.cache', expire_after=3600)
        retry_session = retry(cache_session, retries=5, backoff_factor=0.2)

        params = {
            "latitude": -12.9756,
            "longitude": -38.491,
            "current": "temperature_2m,relative_humidity_2m,rain,weather_code,wind_speed_10m",
            "timezone": "America/Sao_Paulo",
        }

        try:
            response = retry_session.get(WEATHER_API_URL, params=params)
            response.raise_for_status()
            data_json = response.json()

            current = data_json["current"]
            currentUnits = data_json["current_units"]

            data = {
                "temperature": f"{current['temperature_2m']} {currentUnits['temperature_2m']}",
                "humidity": f"{current['relative_humidity_2m']} {currentUnits['relative_humidity_2m']}",
                "wind_speed": f"{current['wind_speed_10m']} {currentUnits['wind_speed_10m']}",
                "weather_code": f"{current['weather_code']} {currentUnits['weather_code']}",
                "rain": f"{current['rain']} {currentUnits['rain']}",
                "timestamp": data_json['current']['time'],
            }

            return data
        except requests.exceptions.HTTPError as e:
            raise Exception(f"Erro HTTP na API do OpenMeteo: {e.response.status_code} - {e.response.text}") from e
        except requests.exceptions.RequestException as e:
            raise Exception(f"Erro ao conectar com a API do OpenMeteo: {e}") from e
        except (KeyError, ValueError) as e:
            raise Exception(f"Erro ao processar resposta da API: {e}") from e