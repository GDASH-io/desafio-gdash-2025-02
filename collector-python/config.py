from __future__ import annotations

from typing import Optional

from pydantic import AnyHttpUrl, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    openweather_api_key: str = Field(..., alias="OPENWEATHER_API_KEY")
    openweather_base_url: AnyHttpUrl = Field(
        "https://api.openweathermap.org/data/2.5", alias="OPENWEATHER_BASE_URL"
    )
    openweather_city_name: Optional[str] = Field(None, alias="OPENWEATHER_CITY_NAME")
    openweather_city_id: Optional[int] = Field(None, alias="OPENWEATHER_CITY_ID")
    openweather_lat: Optional[float] = Field(None, alias="OPENWEATHER_LAT")
    openweather_lon: Optional[float] = Field(None, alias="OPENWEATHER_LON")
    openweather_units: str = Field("metric", alias="OPENWEATHER_UNITS")
    openweather_lang: str = Field("pt_br", alias="OPENWEATHER_LANG")

    collect_interval_seconds: int = Field(900, alias="COLLECT_INTERVAL_SECONDS")
    service_name: str = Field("collector-python", alias="SERVICE_NAME")

    rabbitmq_host: str = Field("rabbitmq", alias="RABBITMQ_HOST")
    rabbitmq_port: int = Field(5672, alias="RABBITMQ_PORT")
    rabbitmq_user: str = Field("guest", alias="RABBITMQ_USER")
    rabbitmq_password: str = Field("guest", alias="RABBITMQ_PASSWORD")
    rabbitmq_vhost: str = Field("/", alias="RABBITMQ_VHOST")
    rabbitmq_queue: str = Field("weather.readings", alias="RABBITMQ_QUEUE")
    rabbitmq_exchange: str = Field("", alias="RABBITMQ_EXCHANGE")
    rabbitmq_routing_key: str = Field("weather.readings", alias="RABBITMQ_ROUTING_KEY")

    log_level: str = Field("INFO", alias="LOG_LEVEL")

    @field_validator("openweather_units")
    @classmethod
    def validate_units(cls, v: str) -> str:
        allowed = {"standard", "metric", "imperial"}
        if v not in allowed:
            raise ValueError(f"OPENWEATHER_UNITS must be one of {allowed}")
        return v

    @field_validator("log_level")
    @classmethod
    def validate_log_level(cls, v: str) -> str:
        allowed = {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"}
        v_upper = v.upper()
        if v_upper not in allowed:
            raise ValueError(f"LOG_LEVEL must be one of {allowed}")
        return v_upper

    @property
    def has_coordinates(self) -> bool:
        return self.openweather_lat is not None and self.openweather_lon is not None

    @property
    def has_city_id(self) -> bool:
        return self.openweather_city_id is not None

    @property
    def has_city_name(self) -> bool:
        return bool(self.openweather_city_name)


settings = Settings()
