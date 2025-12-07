import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    LAT: str = "-4.6335"
    LNG: str = "-42.1716"
    
    OPEN_METEO_URL: str = f"https://api.open-meteo.com/v1/forecast?latitude={LAT}&longitude={LNG}&daily=temperature_2m_max&hourly=temperature_2m,relative_humidity_2m,rain,apparent_temperature,wind_speed_10m&current=temperature_2m,rain&timezone=America%2FSao_Paulo"
    
    RABBITMQ_URL: str = os.getenv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
    NAME: str = "clima"

    class Config:
        env_file = ".env"

settings = Settings()