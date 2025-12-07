"""Tests for models."""
import pytest
import sys
from pathlib import Path

# Add parent directory to path to import modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from datetime import datetime
from models import WeatherData, WeatherForecast


class TestWeatherData:
    """Test WeatherData model."""

    def test_weather_data_creation(self):
        """Test creating WeatherData with required fields."""
        data = WeatherData(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
            temperature_2m=25.5,
            relative_humidity_2m=65.0,
            weather_code=1,
        )
        assert data.latitude == 23.5505
        assert data.longitude == -46.6333
        assert data.temperature_2m == 25.5
        assert data.relative_humidity_2m == 65.0

    def test_weather_data_with_optional_fields(self):
        """Test creating WeatherData with optional fields."""
        data = WeatherData(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
            elevation=800.0,
            temperature_2m=25.5,
            relative_humidity_2m=65.0,
            apparent_temperature=26.0,
            precipitation=0.5,
            wind_speed_10m=10.0,
            weather_code=1,
        )
        assert data.elevation == 800.0
        assert data.apparent_temperature == 26.0
        assert data.precipitation == 0.5
        assert data.wind_speed_10m == 10.0

    def test_weather_data_validation(self):
        """Test WeatherData validation."""
        with pytest.raises(ValueError):
            WeatherData(
                latitude=23.5505,
                longitude=-46.6333,
                timezone="America/Sao_Paulo",
                temperature_2m=25.5,
                relative_humidity_2m=150.0,  # Invalid: > 100
                weather_code=1,
            )

    def test_weather_data_to_dict(self):
        """Test converting WeatherData to dictionary."""
        data = WeatherData(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
            temperature_2m=25.5,
            relative_humidity_2m=65.0,
            weather_code=1,
        )
        data_dict = data.to_dict()
        assert isinstance(data_dict, dict)
        assert data_dict["latitude"] == 23.5505
        assert data_dict["temperature_2m"] == 25.5


class TestWeatherForecast:
    """Test WeatherForecast model."""

    def test_weather_forecast_creation(self):
        """Test creating WeatherForecast."""
        current = WeatherData(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
            temperature_2m=25.5,
            relative_humidity_2m=65.0,
            weather_code=1,
        )
        forecast = WeatherForecast(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
            current=current,
            hourly=[],
        )
        assert forecast.current.temperature_2m == 25.5
        assert forecast.hourly == []

