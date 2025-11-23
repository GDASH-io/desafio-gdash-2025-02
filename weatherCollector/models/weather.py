# Weather DTO
from dataclasses import dataclass
from typing import Optional


@dataclass
class Weather:
    temperature: Optional[float] = None
    feels_like: Optional[float] = None
    humidity: Optional[int] = None
    precipitation: Optional[float] = None
    rain: Optional[float] = None
    condition: str = "unknown"
    weather_code: int = 0
    cloud_cover: Optional[int] = None
    pressure: Optional[float] = None
    wind_speed: Optional[float] = None
    wind_direction: Optional[int] = None
    wind_gust: Optional[float] = None
    rain_probability: Optional[int] = None
    
    def to_dict(self) -> dict:
        return {
            "temperature": self.temperature,
            "feels_like": self.feels_like,
            "humidity": self.humidity,
            "precipitation": self.precipitation,
            "rain": self.rain,
            "condition": self.condition,
            "weather_code": self.weather_code,
            "cloud_cover": self.cloud_cover,
            "pressure": self.pressure,
            "wind_speed": self.wind_speed,
            "wind_direction": self.wind_direction,
            "wind_gust": self.wind_gust,
            "rain_probability": self.rain_probability,
        }