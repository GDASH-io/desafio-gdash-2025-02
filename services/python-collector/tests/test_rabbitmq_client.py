"""Tests for rabbitmq_client module."""
import json
from unittest.mock import MagicMock, patch

import pika
import pytest
from pika.exceptions import AMQPConnectionError, AMQPChannelError

from rabbitmq_client import RabbitMQClient


class TestRabbitMQClient:
    """Test RabbitMQClient class."""

    def test_init(self):
        """Test RabbitMQClient initialization."""
        client = RabbitMQClient(
            host="test-host",
            port=5672,
            user="test-user",
            password="test-password",
            vhost="/test",
        )
        
        assert client.host == "test-host"
        assert client.port == 5672
        assert client.user == "test-user"
        assert client.password == "test-password"
        assert client.vhost == "/test"
        assert client.connection is None
        assert client.channel is None

    @patch("rabbitmq_client.pika.BlockingConnection")
    def test_connect_success(self, mock_connection_class):
        """Test successful connection to RabbitMQ."""
        # Setup mocks
        mock_conn = MagicMock()
        mock_channel = MagicMock()
        mock_connection_class.return_value = mock_conn
        mock_conn.channel.return_value = mock_channel
        
        client = RabbitMQClient()
        client.connect(max_retries=1)
        
        assert client.connection == mock_conn
        assert client.channel == mock_channel
        mock_connection_class.assert_called_once()
        mock_channel.exchange_declare.assert_called_once()
        mock_channel.queue_declare.assert_called()
        mock_channel.queue_bind.assert_called_once()

    @patch("rabbitmq_client.pika.BlockingConnection")
    @patch("rabbitmq_client.time.sleep")
    def test_connect_retry(self, mock_sleep, mock_connection_class):
        """Test connection retry logic."""
        # Fail first attempt, succeed on second
        mock_connection_class.side_effect = [
            AMQPConnectionError("Connection failed"),
            MagicMock(),
        ]
        
        client = RabbitMQClient()
        
        # Mock successful connection on retry
        mock_conn = MagicMock()
        mock_channel = MagicMock()
        mock_connection_class.side_effect = [
            AMQPConnectionError("Connection failed"),
            mock_conn,
        ]
        mock_conn.channel.return_value = mock_channel
        
        # Reset side_effect to use the mocked connection
        mock_connection_class.side_effect = [
            AMQPConnectionError("Connection failed"),
            mock_conn,
        ]
        
        client.connect(max_retries=2, retry_delay=0.1)
        
        assert client.connection == mock_conn
        assert mock_sleep.called  # Should have slept between retries

    @patch("rabbitmq_client.pika.BlockingConnection")
    @patch("rabbitmq_client.time.sleep")
    def test_connect_max_retries_exceeded(self, mock_sleep, mock_connection_class):
        """Test connection fails after max retries."""
        mock_connection_class.side_effect = AMQPConnectionError("Connection failed")
        
        client = RabbitMQClient()
        
        with pytest.raises(AMQPConnectionError):
            client.connect(max_retries=3, retry_delay=0.1)
        
        assert mock_sleep.call_count == 2  # Should retry 2 times (3 total attempts)

    def test_is_connected_not_connected(self):
        """Test is_connected returns False when not connected."""
        client = RabbitMQClient()
        assert client.is_connected() is False

    def test_is_connected_closed_connection(self):
        """Test is_connected returns False when connection is closed."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = True
        client.connection = mock_conn
        
        assert client.is_connected() is False

    def test_is_connected_closed_channel(self):
        """Test is_connected returns False when channel is closed."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = False
        client.connection = mock_conn
        client.channel = mock_channel
        
        assert client.is_connected() is False

    def test_is_connected_true(self):
        """Test is_connected returns True when connected."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = True
        client.connection = mock_conn
        client.channel = mock_channel
        
        assert client.is_connected() is True

    def test_disconnect(self):
        """Test disconnecting from RabbitMQ."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        client.connection = mock_conn
        
        client.disconnect()
        
        mock_conn.close.assert_called_once()

    def test_disconnect_already_closed(self):
        """Test disconnecting when already closed."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = True
        client.connection = mock_conn
        
        # Should not raise an error
        client.disconnect()
        
        # Should not try to close
        mock_conn.close.assert_not_called()

    def test_disconnect_no_connection(self):
        """Test disconnecting when no connection."""
        client = RabbitMQClient()
        
        # Should not raise an error
        client.disconnect()

    @patch("rabbitmq_client.RabbitMQClient.connect")
    def test_publish_not_connected_reconnects(self, mock_connect):
        """Test publish reconnects if not connected."""
        client = RabbitMQClient()
        
        # Mock connection after reconnect
        mock_conn = MagicMock()
        mock_channel = MagicMock()
        mock_conn.is_closed = False
        mock_channel.is_open = True
        mock_conn.channel.return_value = mock_channel
        
        def connect_side_effect():
            client.connection = mock_conn
            client.channel = mock_channel
        
        mock_connect.side_effect = connect_side_effect
        
        message = {"test": "data"}
        result = client.publish(message)
        
        mock_connect.assert_called_once()
        assert result is True

    def test_publish_success(self):
        """Test successful message publishing."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = True
        client.connection = mock_conn
        client.channel = mock_channel
        
        message = {"test": "data", "timestamp": "2024-01-01T00:00:00"}
        result = client.publish(message)
        
        assert result is True
        mock_channel.basic_publish.assert_called_once()
        
        # Verify message was published correctly
        call_args = mock_channel.basic_publish.call_args
        assert call_args[1]["exchange"] == client.exchange
        assert call_args[1]["routing_key"] == client.routing_key
        assert call_args[1]["mandatory"] is True

    def test_publish_with_trace_id(self):
        """Test publishing message with trace_id."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = True
        client.connection = mock_conn
        client.channel = mock_channel
        
        message = {"test": "data"}
        trace_id = "test-trace-id-123"
        result = client.publish(message, trace_id=trace_id)
        
        assert result is True
        
        # Verify trace_id was added to headers
        call_args = mock_channel.basic_publish.call_args
        properties = call_args[1]["properties"]
        assert properties.headers["trace_id"] == trace_id

    def test_publish_with_custom_routing_key(self):
        """Test publishing message with custom routing key."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = True
        client.connection = mock_conn
        client.channel = mock_channel
        
        message = {"test": "data"}
        custom_routing_key = "custom.key"
        result = client.publish(message, routing_key=custom_routing_key)
        
        assert result is True
        
        # Verify custom routing key was used
        call_args = mock_channel.basic_publish.call_args
        assert call_args[1]["routing_key"] == custom_routing_key

    def test_publish_failure(self):
        """Test publishing fails on exception."""
        client = RabbitMQClient()
        mock_conn = MagicMock()
        mock_conn.is_closed = False
        mock_channel = MagicMock()
        mock_channel.is_open = True
        mock_channel.basic_publish.side_effect = Exception("Publish failed")
        client.connection = mock_conn
        client.channel = mock_channel
        
        message = {"test": "data"}
        result = client.publish(message)
        
        assert result is False

