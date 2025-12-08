from pydantic import BaseModel, Field
from typing import List


class CurrentWeather(BaseModel):
    """Dados meteorológicos atuais."""
    time: str = Field(..., description="Timestamp da medição")
    temperature_2m: float = Field(..., description="Temperatura a 2m (°C)")
    relative_humidity_2m: float = Field(..., description="Umidade relativa (%)")
    apparent_temperature: float = Field(..., description="Sensação térmica (°C)")
    wind_speed_10m: float = Field(..., description="Velocidade do vento a 10m (km/h)")
    rain: float = Field(..., description="Precipitação (mm)")


class HourlyWeather(BaseModel):
    """Previsão meteorológica horária."""
    date: List[str] = Field(..., description="Timestamps horários")
    temperature_2m: List[float] = Field(..., description="Temperatura a 2m (°C)")
    relative_humidity_2m: List[float] = Field(..., description="Umidade relativa (%)")
    apparent_temperature: List[float] = Field(..., description="Sensação térmica (°C)")
    rain: List[float] = Field(..., description="Precipitação (mm)")
    precipitation_probability: List[float] = Field(..., description="Probabilidade de chuva (%)")
    dew_point_2m: List[float] = Field(..., description="Ponto de orvalho (°C)")
    surface_pressure: List[float] = Field(..., description="Pressão superficial (hPa)")
    wind_speed_10m: List[float] = Field(..., description="Velocidade do vento a 10m (km/h)")
    wind_speed_80m: List[float] = Field(..., description="Velocidade do vento a 80m (km/h)")
    cloud_cover_high: List[float] = Field(..., description="Cobertura de nuvens altas (%)")


class DailyWeather(BaseModel):
    """Previsão meteorológica diária."""
    date: List[str] = Field(..., description="Datas")
    temperature_2m_max: List[float] = Field(..., description="Temperatura máxima (°C)")
    temperature_2m_min: List[float] = Field(..., description="Temperatura mínima (°C)")
    apparent_temperature_min: List[float] = Field(..., description="Sensação térmica mínima (°C)")
    apparent_temperature_max: List[float] = Field(..., description="Sensação térmica máxima (°C)")
    wind_speed_10m_max: List[float] = Field(..., description="Velocidade máxima do vento (km/h)")


class WeatherResponse(BaseModel):
    """Resposta completa da API meteorológica."""
    latitude: float = Field(..., description="Latitude da localização")
    longitude: float = Field(..., description="Longitude da localização")
    elevation: float = Field(..., description="Elevação (m)")
    timezone: str = Field(..., description="Fuso horário")
    utc_offset_seconds: int = Field(..., description="Offset UTC (segundos)")
    current: CurrentWeather
    hourly: HourlyWeather
    daily: DailyWeather