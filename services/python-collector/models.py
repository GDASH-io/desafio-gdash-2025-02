"""Data models for weather collection."""
from datetime import UTC, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


class WeatherData(BaseModel):
    """Weather data model."""

    model_config = ConfigDict(
        populate_by_name=True,
    )

    timestamp: datetime = Field(default_factory=lambda: datetime.now(UTC))
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    timezone: str
    elevation: Optional[float] = None

    # Current conditions
    temperature_2m: float = Field(..., alias="temperature_2m")
    relative_humidity_2m: float = Field(..., ge=0, le=100, alias="relative_humidity_2m")
    apparent_temperature: Optional[float] = Field(None, alias="apparent_temperature")
    precipitation: float = Field(0.0, ge=0, alias="precipitation")
    rain: float = Field(0.0, ge=0, alias="rain")
    snowfall: float = Field(0.0, ge=0, alias="snowfall")
    weather_code: int = Field(..., alias="weather_code")
    cloud_cover: float = Field(0.0, ge=0, le=100, alias="cloud_cover")
    pressure_msl: Optional[float] = Field(None, alias="pressure_msl")
    surface_pressure: Optional[float] = Field(None, alias="surface_pressure")

    # Wind
    wind_speed_10m: float = Field(0.0, ge=0, alias="wind_speed_10m")
    wind_direction_10m: Optional[float] = Field(None, ge=0, le=360, alias="wind_direction_10m")
    wind_gusts_10m: Optional[float] = Field(None, ge=0, alias="wind_gusts_10m")

    # Additional data
    visibility: Optional[float] = Field(None, ge=0, alias="visibility")
    uv_index: Optional[float] = Field(None, ge=0, alias="uv_index")
    is_day: Optional[int] = Field(None, ge=0, le=1, alias="is_day")

    @field_validator("timestamp", mode="before")
    @classmethod
    def parse_timestamp(cls, v):
        """Parse timestamp from string or datetime."""
        if isinstance(v, str):
            return datetime.fromisoformat(v.replace("Z", "+00:00"))
        return v or datetime.now(UTC)
    
    @field_serializer("timestamp")
    def serialize_timestamp(self, value: datetime) -> str:
        """Serialize timestamp to ISO format."""
        return value.isoformat()

    def to_dict(self) -> dict:
        """Convert to dictionary for JSON serialization."""
        return self.model_dump(mode="json", exclude_none=True)


class WeatherForecast(BaseModel):
    """Weather forecast model with hourly data."""

    latitude: float
    longitude: float
    timezone: str
    elevation: Optional[float] = None
    current: WeatherData
    hourly: list[dict] = Field(default_factory=list)

    def to_dict(self) -> dict:
        """Convert to dictionary."""
        return {
            "latitude": self.latitude,
            "longitude": self.longitude,
            "timezone": self.timezone,
            "elevation": self.elevation,
            "current": self.current.to_dict(),
            "hourly": self.hourly,
        }


