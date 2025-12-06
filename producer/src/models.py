from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Any


class WeatherReading(BaseModel):
    provider: str = "open-meteo"
    latitude: float
    longitude: float
    timestamp: datetime
    temperature_c: Optional[float] = None
    humidity_pct: Optional[float] = None
    wind_speed_m_s: Optional[float] = None
    precip_probability_pct: Optional[float] = None
    raw: Optional[dict] = None


class CoreInsight(BaseModel):
    temp_avg: Optional[float] = Field(None, alias="temp_avg")
    alert: Optional[str] = Field(None, alias="alert")
    trend: Optional[str] = Field(None, alias="trend")
    raw_model_output: Optional[str] = Field(None, alias="raw_model_output")


class AIInsight(BaseModel):
    created_at: datetime
    summary: str
    rain_alert: Optional[bool] = False
    confidence: Optional[float] = None
    trend: Optional[str] = None
    details: Optional[Any] = None


class InsightEnvelope(BaseModel):
    core: Optional[CoreInsight] = None
    ai: Optional[AIInsight] = None

    class Config:
        allow_population_by_field_name = True
