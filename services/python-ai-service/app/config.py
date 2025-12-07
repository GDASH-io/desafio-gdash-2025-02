"""
Configuration settings
"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings"""

    # MongoDB settings
    mongodb_uri: str = "mongodb://admin:admin123@mongodb:27017/gdash?authSource=admin"
    mongodb_database: str = "gdash"
    mongodb_collection: str = "weather_logs"

    # API settings
    api_host: str = "0.0.0.0"
    api_port: int = 8000

    # NestJS API settings
    nestjs_api_url: str = "http://nestjs-api:3000/api"

    # ML settings
    prediction_window_hours: int = 24
    min_data_points: int = 10

    # Logging
    log_level: str = "INFO"
    log_file: Optional[str] = None  # Optional: path to log file
    log_max_bytes: int = 10 * 1024 * 1024  # 10MB per file
    log_backup_count: int = 5  # Number of backup files

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

