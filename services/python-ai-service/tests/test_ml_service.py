"""Tests for ML service."""
import pytest
import sys
from pathlib import Path

# Add parent directory to path to import modules
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

import numpy as np
from datetime import datetime, timedelta
from unittest.mock import Mock, patch, MagicMock
from app.services.ml_service import MLService
from app.services.data_service import DataService


class TestMLService:
    """Test MLService."""

    @pytest.fixture
    def mock_data_service(self):
        """Create mock DataService."""
        return Mock(spec=DataService)

    @pytest.fixture
    def ml_service(self, mock_data_service):
        """Create MLService instance."""
        return MLService(mock_data_service)

    def test_calculate_trend_increasing(self, ml_service):
        """Test trend calculation for increasing values."""
        values = [20.0, 22.0, 24.0, 26.0, 28.0]
        trend = ml_service.calculate_trend(values)
        assert trend["direction"] == "increasing"
        assert trend["slope"] > 0

    def test_calculate_trend_decreasing(self, ml_service):
        """Test trend calculation for decreasing values."""
        values = [28.0, 26.0, 24.0, 22.0, 20.0]
        trend = ml_service.calculate_trend(values)
        assert trend["direction"] == "decreasing"
        assert trend["slope"] < 0

    def test_calculate_trend_stable(self, ml_service):
        """Test trend calculation for stable values."""
        values = [25.0, 25.0, 25.0, 25.0, 25.0]
        trend = ml_service.calculate_trend(values)
        assert trend["direction"] == "stable"
        assert abs(trend["slope"]) < 0.1

    def test_detect_anomalies(self, ml_service):
        """Test anomaly detection."""
        values = [20.0, 21.0, 22.0, 50.0, 23.0, 24.0]  # 50.0 is an anomaly
        anomalies = ml_service.detect_anomalies(values, threshold=2.0)
        assert len(anomalies) > 0
        assert 3 in anomalies  # Index of anomaly

    def test_predict_temperature(self, ml_service):
        """Test temperature prediction."""
        temperature_data = [20.0, 21.0, 22.0, 23.0, 24.0]
        prediction = ml_service.predict_temperature(temperature_data, hours_ahead=1)
        assert isinstance(prediction, float)
        assert prediction > 0

    @pytest.mark.asyncio
    async def test_generate_insights_with_cache(self, ml_service, mock_data_service):
        """Test insights generation with cache."""
        # Mock data service methods
        mock_data_service.fetch_recent_data.return_value = [
            {
                "timestamp": datetime.now().isoformat(),
                "temperature_2m": 25.0,
                "relative_humidity_2m": 60.0,
                "precipitation": 0.0,
            }
        ]

        # First call should fetch data
        result1 = await ml_service.generate_insights(force_refresh=False)
        assert "insights" in result1
        assert "summary" in result1

        # Second call should use cache
        result2 = await ml_service.generate_insights(force_refresh=False)
        assert result2.get("from_cache", False) or result1 == result2

    @pytest.mark.asyncio
    async def test_generate_insights_force_refresh(self, ml_service, mock_data_service):
        """Test insights generation with force refresh."""
        mock_data_service.fetch_recent_data.return_value = [
            {
                "timestamp": datetime.now().isoformat(),
                "temperature_2m": 25.0,
                "relative_humidity_2m": 60.0,
                "precipitation": 0.0,
            }
        ]

        # Force refresh should bypass cache
        result = await ml_service.generate_insights(force_refresh=True)
        assert "insights" in result
        assert result.get("from_cache", False) == False

