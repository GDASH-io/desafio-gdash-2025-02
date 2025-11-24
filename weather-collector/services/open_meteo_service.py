import requests
from interfaces.weather_service import WeatherService
from models.weather import Weather
from const.weather_codes import get_weather_code_description

class OpenMeteoService(WeatherService):
    
    BASE_URL = "https://api.open-meteo.com/v1/forecast"
    
    def __init__(self, timeout: int = 10):
        self.timeout = timeout
    
    def get_current(self, latitude: float, longitude: float) -> Weather:

        url = self._build_url(latitude, longitude)

        params = (
           f"?latitude={latitude}&longitude={longitude}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,"
            "weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m"
            "&hourly=precipitation_probability"
            "&timezone=auto"
        )
        url = f"{self.BASE_URL}{params}"
        
        try:
            response = requests.get(url, timeout=self.timeout)
            response.raise_for_status()
            data = response.json()
        except requests.RequestException as e:
            raise requests.RequestException(f"Failed to fetch weather data: {e}")
        except ValueError as e:
            raise ValueError(f"Invalid JSON response: {e}")
        
        return self._parse_response(data)
    
    def _build_url(self, latitude: float, longitude: float) -> str:
        #Build API request URL
        params = (
            f"?latitude={latitude}&longitude={longitude}"
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,"
            "weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m"
            "&hourly=precipitation_probability"
            "&timezone=auto"
        )
        return f"{self.BASE_URL}{params}"
    
    def _parse_response(self, data: dict) -> Weather:
        #Parse API response into Weather object
        current = data.get("current", {})
        
        # Get weather condition
        weather_code = current.get("weather_code", 0)
        condition = get_weather_code_description(weather_code)
         
        return Weather(
            temperature=current.get("temperature_2m"),
            feels_like=current.get("apparent_temperature"),
            humidity=current.get("relative_humidity_2m"),
            precipitation=current.get("precipitation"),
            rain=current.get("rain"),
            condition=condition,
            weather_code=weather_code,
            cloud_cover=current.get("cloud_cover"),
            pressure=current.get("surface_pressure"),
            wind_speed=current.get("wind_speed_10m"),
            wind_direction=current.get("wind_direction_10m"),
            wind_gust=current.get("wind_gusts_10m"),
            rain_probability= current.get("rain_probability"),
        )
    