from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, Optional

from pydantic import BaseModel, Field, field_validator

class Location(BaseModel):
    city: str
    country: str
    lat: float
    lon: float

class Temperature(BaseModel):
    value: float
    feels_like: float
    unit: str = Field("C", pattern="^(C|F|K)$")

class Wind(BaseModel):
    speed: float
    direction_deg: int

class WeatherMessage(BaseModel):
    source: str = "openweather"
    collected_at: datetime
    location: Location
    temperature: Temperature
    humidity: int = Field(..., ge=0, le=100)
    wind: Wind
    pressure: int
    clouds: int = Field(..., ge=0, le=100)
    rain_probability: Optional[float] = Field(None, ge=0.0, le=1.0)
    condition: str
    raw: Dict[str, Any]

    @field_validator("collected_at", mode="before")
    @classmethod
    def ensure_timezone(cls, v: Any) -> datetime:
        if isinstance(v, datetime):
            if v.tzinfo is None:
                return v.replace(tzinfo=timezone.utc)
            return v
        dt = datetime.fromisoformat(str(v))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt

    @classmethod
    def from_openweather(
        cls,
        payload: Dict[str, Any],
        units: str = "metric",
        lang: str = "pt_br",
    ) -> "WeatherMessage":
        coord = payload.get("coord", {}) or {}
        main = payload.get("main", {}) or {}
        wind = payload.get("wind", {}) or {}
        sys = payload.get("sys", {}) or {}
        clouds = payload.get("clouds", {}) or {}
        weather_list = payload.get("weather") or []
        weather = weather_list[0] if weather_list else {}

        timestamp = payload.get("dt")
        if timestamp is not None:
            collected_at = datetime.fromtimestamp(int(timestamp), tz=timezone.utc)
        else:
            collected_at = datetime.now(tz=timezone.utc)

        unit_map = {"metric": "C", "imperial": "F", "standard": "K"}
        temp_unit = unit_map.get(units, "C")

        loc = Location(
            city=str(payload.get("name") or "Unknown"),
            country=str(sys.get("country") or ""),
            lat=float(coord.get("lat") or 0.0),
            lon=float(coord.get("lon") or 0.0),
        )

        temp_value = main.get("temp")
        feels_like_value = main.get("feels_like")

        temp = Temperature(
            value=float(temp_value if temp_value is not None else 0.0),
            feels_like=float(feels_like_value if feels_like_value is not None else 0.0),
            unit=temp_unit,
        )

        wind_model = Wind(
            speed=float(wind.get("speed") or 0.0),
            direction_deg=int(wind.get("deg") or 0),
        )

        condition = str(weather.get("description") or "")

        msg = cls(
            collected_at=collected_at,
            location=loc,
            temperature=temp,
            humidity=int(main.get("humidity") or 0),
            wind=wind_model,
            pressure=int(main.get("pressure") or 0),
            clouds=int(clouds.get("all") or 0),
            rain_probability=None,
            condition=condition,
            raw=payload,
        )
        return msg
