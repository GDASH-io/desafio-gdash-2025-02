from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    RABBITMQ_URL: str

    OPENMETEO_URL: str
    LOCATION_LAT: float
    LOCATION_LON: float
    PRODUCER_INTERVAL_MINUTES: int = 60

    INSIGHT_MODEL_NAME: str = "bert-base-multilingual-cased"
    INSIGHT_ENABLED: bool = True

    class Config:
        env_file = ".env"

settings = Settings()
