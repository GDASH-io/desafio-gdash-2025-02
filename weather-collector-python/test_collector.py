import json
import pytest
from unittest.mock import Mock, patch, MagicMock
from collector import WeatherCollector, COLLECTION_INTERVAL


class TestWeatherCollector:
    @patch('collector.pika.BlockingConnection')
    def test_init(self, mock_connection):
        mock_channel = Mock()
        mock_connection.return_value.channel.return_value = mock_channel
        
        collector = WeatherCollector()
        
        assert collector.connection is not None
        assert collector.channel is not None
        mock_channel.queue_declare.assert_called_once()

    @patch('collector.requests.get')
    def test_fetch_weather_data_success(self, mock_get):
        mock_response = Mock()
        mock_response.json.return_value = {
            'current': {
                'temperature_2m': 25.5,
                'relative_humidity_2m': 65,
                'apparent_temperature': 26.0,
                'precipitation': 0,
                'rain': 0,
                'weather_code': 0,
                'wind_speed_10m': 10.5,
                'wind_direction_10m': 180
            }
        }
        mock_response.raise_for_status = Mock()
        mock_get.return_value = mock_response

        with patch('collector.pika.BlockingConnection'):
            collector = WeatherCollector()
            data = collector.fetch_weather_data()

        assert data is not None
        assert data['temperature'] == 25.5
        assert data['humidity'] == 65
        assert data['location'] is not None

    @patch('collector.requests.get')
    def test_fetch_weather_data_failure(self, mock_get):
        mock_get.side_effect = Exception("API Error")

        with patch('collector.pika.BlockingConnection'):
            collector = WeatherCollector()
            data = collector.fetch_weather_data()

        assert data is None

    @patch('collector.pika.BlockingConnection')
    def test_send_to_queue_success(self, mock_connection):
        mock_channel = Mock()
        mock_connection.return_value.channel.return_value = mock_channel
        mock_connection.return_value.is_closed = False

        collector = WeatherCollector()
        test_data = {
            'location': 'Test City',
            'temperature': 25.5,
            'humidity': 65
        }

        collector.send_to_queue(test_data)

        mock_channel.basic_publish.assert_called_once()
        call_args = mock_channel.basic_publish.call_args
        
        body = call_args[1]['body']
        parsed = json.loads(body)
        assert parsed['temperature'] == 25.5

    @patch('collector.pika.BlockingConnection')
    def test_send_to_queue_reconnect(self, mock_connection):
        mock_channel = Mock()
        mock_channel.basic_publish.side_effect = [Exception("Connection lost"), None]
        mock_connection.return_value.channel.return_value = mock_channel
        mock_connection.return_value.is_closed = True

        collector = WeatherCollector()
        test_data = {'temperature': 25.5}

        collector.send_to_queue(test_data)

    @patch('collector.requests.get')
    @patch('collector.pika.BlockingConnection')
    def test_collect_and_send(self, mock_connection, mock_get):
        mock_response = Mock()
        mock_response.json.return_value = {
            'current': {
                'temperature_2m': 25.5,
                'relative_humidity_2m': 65,
                'apparent_temperature': 26.0,
                'precipitation': 0,
                'rain': 0,
                'weather_code': 0,
                'wind_speed_10m': 10.5,
                'wind_direction_10m': 180
            }
        }
        mock_response.raise_for_status = Mock()
        mock_get.return_value = mock_response

        mock_channel = Mock()
        mock_connection.return_value.channel.return_value = mock_channel
        mock_connection.return_value.is_closed = False

        collector = WeatherCollector()
        collector.collect_and_send()

        mock_channel.basic_publish.assert_called_once()

    def test_collection_interval_is_valid(self):
        assert COLLECTION_INTERVAL > 0
        assert isinstance(COLLECTION_INTERVAL, int)


class TestEnvironmentVariables:
    def test_default_values(self):
        from collector import LATITUDE, LONGITUDE, RABBITMQ_HOST, RABBITMQ_PORT
        
        assert LATITUDE is not None
        assert LONGITUDE is not None
        assert RABBITMQ_HOST is not None
        assert RABBITMQ_PORT > 0


if __name__ == '__main__':
    pytest.main([__file__, '-v'])
