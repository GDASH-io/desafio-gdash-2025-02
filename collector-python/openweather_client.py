from __future__ import annotations

import logging
from typing import Any, Dict, Optional

import requests

from config import settings

logger = logging.getLogger(__name__)

class OpenWeatherClient:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = "https://api.openweathermap.org/data/2.5",
    ) -> None:
        self.api_key = api_key or settings.openweather_api_key
        self.base_url = base_url.rstrip("/")

    def get_current_weather(self) -> Dict[str, Any]:
        params: Dict[str, Any] = {
            "appid": self.api_key,
            "units": settings.openweather_units,
            "lang": settings.openweather_lang,
        }

        endpoint = f"{self.base_url}/weather"

        if settings.has_city_id:
            params["id"] = settings.openweather_city_id
        elif settings.has_coordinates:
            params["lat"] = settings.openweather_lat
            params["lon"] = settings.openweather_lon
        elif settings.has_city_name:
            params["q"] = settings.openweather_city_name
        else:
            raise RuntimeError(
                "Configure OPENWEATHER_CITY_ID, OPENWEATHER_CITY_NAME ou OPENWEATHER_LAT/LON."
            )

        logger.debug(
            "Requesting OpenWeather",
            extra={"endpoint": endpoint, "params": params},
        )

        try:
            resp = requests.get(endpoint, params=params, timeout=20)
            resp.raise_for_status()
        except requests.exceptions.Timeout as exc:
            logger.error(
                "Timeout ao chamar OpenWeather",
                extra={"endpoint": endpoint, "params": params},
                exc_info=True,
            )
            raise
        except requests.RequestException as exc:
            logger.error(
                "Erro ao chamar OpenWeather",
                extra={"endpoint": endpoint, "params": params},
                exc_info=True,
            )
            raise

        data = resp.json()
        logger.debug("OpenWeather response received")
        return data
