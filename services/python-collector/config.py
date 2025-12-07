"""Configuration module for Python Weather Collector."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings."""

    # RabbitMQ Configuration
    rabbitmq_host: str = "localhost"
    rabbitmq_port: int = 5672
    rabbitmq_user: str = "admin"
    rabbitmq_password: str = "admin123"
    rabbitmq_vhost: str = "/"
    rabbitmq_queue: str = "weather_data"
    rabbitmq_exchange: str = "weather"
    rabbitmq_routing_key: str = "data"

    # Weather API Configuration
    weather_api_url: str = "https://api.open-meteo.com/v1"
    latitude: float = -28.4833  # Tubarão SC
    longitude: float = -49.0069  # Tubarão SC
    timezone: str = "America/Sao_Paulo"

    # Collection Configuration
    collect_interval: int = 3600  # seconds (1 hour)

    # Logging
    log_level: str = "INFO"
    log_format: str = "json"
    log_file: str | None = None  # Optional: path to log file (e.g., "/var/log/python-collector/app.log")
    log_max_bytes: int = 10 * 1024 * 1024  # 10MB per file
    log_backup_count: int = 5  # Number of backup files

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()


