"""Tests for weather client."""
import pytest
import sys
from pathlib import Path

# Add parent directory to path to import modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from unittest.mock import Mock, patch, MagicMock
from models import WeatherData
from weather_client import WeatherClient


class TestWeatherClient:
    """Test WeatherClient."""

    @pytest.fixture
    def client(self):
        """Create WeatherClient instance."""
        return WeatherClient()

    @patch('weather_client.requests.Session.get')
    def test_get_current_weather_success(self, mock_get, client):
        """Test successful weather data fetch."""
        mock_response = Mock()
        mock_response.json.return_value = {
            "current": {
                "temperature_2m": 25.5,
                "relative_humidity_2m": 65.0,
                "precipitation": 0.5,
                "wind_speed_10m": 10.0,
                "weather_code": 1,
            },
            "elevation": 800.0,
        }
        mock_response.raise_for_status = Mock()
        mock_get.return_value = mock_response

        result = client.get_current_weather(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
        )

        assert isinstance(result, WeatherData)
        assert result.temperature_2m == 25.5
        assert result.relative_humidity_2m == 65.0
        mock_get.assert_called_once()

    @patch('weather_client.requests.Session.get')
    def test_get_current_weather_api_error(self, mock_get, client):
        """Test weather API error handling."""
        mock_get.side_effect = Exception("API Error")

        with pytest.raises(Exception):
            client.get_current_weather(
                latitude=23.5505,
                longitude=-46.6333,
                timezone="America/Sao_Paulo",
            )

    @patch('weather_client.requests.Session.get')
    def test_get_forecast_success(self, mock_get, client):
        """Test successful weather forecast fetch."""
        mock_response = Mock()
        mock_response.json.return_value = {
            "current": {
                "temperature_2m": 25.5,
                "relative_humidity_2m": 65.0,
                "precipitation": 0.5,
                "wind_speed_10m": 10.0,
                "weather_code": 1,
            },
            "hourly": {
                "time": ["2024-01-01T00:00", "2024-01-01T01:00"],
                "temperature_2m": [24.0, 23.5],
                "relative_humidity_2m": [70.0, 72.0],
                "precipitation_probability": [10, 20],
                "weather_code": [1, 2],
                "wind_speed_10m": [8.0, 9.0],
            },
            "elevation": 800.0,
        }
        mock_response.raise_for_status = Mock()
        mock_get.return_value = mock_response

        from models import WeatherForecast
        result = client.get_forecast(
            latitude=23.5505,
            longitude=-46.6333,
            timezone="America/Sao_Paulo",
        )

        assert isinstance(result, WeatherForecast)
        assert result.current.temperature_2m == 25.5
        assert len(result.hourly) == 2
        assert result.hourly[0]["temperature_2m"] == 24.0
        mock_get.assert_called_once()

    @patch('weather_client.requests.Session.get')
    def test_get_forecast_api_error(self, mock_get, client):
        """Test weather forecast API error handling."""
        import requests
        mock_get.side_effect = requests.exceptions.RequestException("API Error")

        with pytest.raises(requests.exceptions.RequestException):
            client.get_forecast(
                latitude=23.5505,
                longitude=-46.6333,
                timezone="America/Sao_Paulo",
            )

