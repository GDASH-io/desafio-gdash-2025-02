"""Open-Meteo API client for weather data collection."""
import time
from typing import Optional

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from config import settings
from logger import get_logger
from models import WeatherData, WeatherForecast

logger = get_logger(__name__)


class WeatherClient:
    """Client for Open-Meteo API."""

    def __init__(self, base_url: Optional[str] = None):
        """Initialize weather client."""
        self.base_url = base_url or settings.weather_api_url
        self.session = self._create_session()
        self.logger = logger.bind(service="weather_client")

    def _create_session(self) -> requests.Session:
        """Create HTTP session with retry strategy."""
        session = requests.Session()
        retry_strategy = Retry(
            total=3,
            backoff_factor=1,
            status_forcelist=[429, 500, 502, 503, 504],
            allowed_methods=["GET"],
        )
        adapter = HTTPAdapter(max_retries=retry_strategy)
        session.mount("http://", adapter)
        session.mount("https://", adapter)
        return session

    def get_current_weather(
        self, latitude: float, longitude: float, timezone: str
    ) -> WeatherData:
        """Get current weather data."""
        url = f"{self.base_url}/forecast"
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": timezone,
            "current": [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "rain",
                "snowfall",
                "weather_code",
                "cloud_cover",
                "pressure_msl",
                "surface_pressure",
                "wind_speed_10m",
                "wind_direction_10m",
                "wind_gusts_10m",
                "visibility",
                "uv_index",
                "is_day",
            ],
            "forecast_days": 1,
        }

        self.logger.info("Fetching weather data", latitude=latitude, longitude=longitude)

        try:
            response = self.session.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()

            current = data.get("current", {})

            # Extract elevation from response
            elevation = data.get("elevation")

            # Parse weather data
            weather_data = WeatherData(
                latitude=latitude,
                longitude=longitude,
                timezone=timezone,
                elevation=elevation,
                temperature_2m=current.get("temperature_2m", 0.0),
                relative_humidity_2m=current.get("relative_humidity_2m", 0.0),
                apparent_temperature=current.get("apparent_temperature"),
                precipitation=current.get("precipitation", 0.0),
                rain=current.get("rain", 0.0),
                snowfall=current.get("snowfall", 0.0),
                weather_code=current.get("weather_code", 0),
                cloud_cover=current.get("cloud_cover", 0.0),
                pressure_msl=current.get("pressure_msl"),
                surface_pressure=current.get("surface_pressure"),
                wind_speed_10m=current.get("wind_speed_10m", 0.0),
                wind_direction_10m=current.get("wind_direction_10m"),
                wind_gusts_10m=current.get("wind_gusts_10m"),
                visibility=current.get("visibility"),
                uv_index=current.get("uv_index"),
                is_day=current.get("is_day"),
            )

            self.logger.info(
                "Weather data fetched successfully",
                temperature=weather_data.temperature_2m,
                humidity=weather_data.relative_humidity_2m,
            )

            return weather_data

        except requests.exceptions.RequestException as e:
            self.logger.error(
                "Failed to fetch weather data",
                error=str(e),
                exc_info=True,
            )
            raise
        except Exception as e:
            self.logger.error(
                "Unexpected error fetching weather data",
                error=str(e),
                exc_info=True,
            )
            raise

    def get_forecast(
        self, latitude: float, longitude: float, timezone: str
    ) -> WeatherForecast:
        """Get weather forecast with hourly data."""
        url = f"{self.base_url}/forecast"
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": timezone,
            "current": [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "rain",
                "snowfall",
                "weather_code",
                "cloud_cover",
                "pressure_msl",
                "surface_pressure",
                "wind_speed_10m",
                "wind_direction_10m",
                "wind_gusts_10m",
                "visibility",
                "uv_index",
                "is_day",
            ],
            "hourly": [
                "temperature_2m",
                "relative_humidity_2m",
                "precipitation_probability",
                "weather_code",
                "wind_speed_10m",
            ],
            "forecast_days": 1,
        }

        self.logger.info(
            "Fetching weather forecast", latitude=latitude, longitude=longitude
        )

        try:
            response = self.session.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()

            current = data.get("current", {})
            hourly = data.get("hourly", {})
            elevation = data.get("elevation")

            # Parse current weather
            current_weather = WeatherData(
                latitude=latitude,
                longitude=longitude,
                timezone=timezone,
                elevation=elevation,
                temperature_2m=current.get("temperature_2m", 0.0),
                relative_humidity_2m=current.get("relative_humidity_2m", 0.0),
                apparent_temperature=current.get("apparent_temperature"),
                precipitation=current.get("precipitation", 0.0),
                rain=current.get("rain", 0.0),
                snowfall=current.get("snowfall", 0.0),
                weather_code=current.get("weather_code", 0),
                cloud_cover=current.get("cloud_cover", 0.0),
                pressure_msl=current.get("pressure_msl"),
                surface_pressure=current.get("surface_pressure"),
                wind_speed_10m=current.get("wind_speed_10m", 0.0),
                wind_direction_10m=current.get("wind_direction_10m"),
                wind_gusts_10m=current.get("wind_gusts_10m"),
                visibility=current.get("visibility"),
                uv_index=current.get("uv_index"),
                is_day=current.get("is_day"),
            )

            # Process hourly data
            hourly_data = []
            if hourly:
                times = hourly.get("time", [])
                temperatures = hourly.get("temperature_2m", [])
                humidities = hourly.get("relative_humidity_2m", [])
                precip_probs = hourly.get("precipitation_probability", [])
                weather_codes = hourly.get("weather_code", [])
                wind_speeds = hourly.get("wind_speed_10m", [])

                for i, time_str in enumerate(times):
                    hourly_data.append(
                        {
                            "time": time_str,
                            "temperature_2m": (
                                temperatures[i] if i < len(temperatures) else None
                            ),
                            "relative_humidity_2m": (
                                humidities[i] if i < len(humidities) else None
                            ),
                            "precipitation_probability": (
                                precip_probs[i] if i < len(precip_probs) else None
                            ),
                            "weather_code": (
                                weather_codes[i] if i < len(weather_codes) else None
                            ),
                            "wind_speed_10m": (
                                wind_speeds[i] if i < len(wind_speeds) else None
                            ),
                        }
                    )

            forecast = WeatherForecast(
                latitude=latitude,
                longitude=longitude,
                timezone=timezone,
                elevation=elevation,
                current=current_weather,
                hourly=hourly_data,
            )

            self.logger.info(
                "Weather forecast fetched successfully",
                hourly_count=len(hourly_data),
            )

            return forecast

        except requests.exceptions.RequestException as e:
            self.logger.error(
                "Failed to fetch weather forecast",
                error=str(e),
                exc_info=True,
            )
            raise
        except Exception as e:
            self.logger.error(
                "Unexpected error fetching weather forecast",
                error=str(e),
                exc_info=True,
            )
            raise


