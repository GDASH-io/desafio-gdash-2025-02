"""RabbitMQ client for message publishing."""
import json
import time
from typing import Optional

import pika
from pika.exceptions import AMQPConnectionError, AMQPChannelError

from config import settings
from logger import get_logger

logger = get_logger(__name__)


class RabbitMQClient:
    """RabbitMQ client for publishing messages."""

    def __init__(
        self,
        host: Optional[str] = None,
        port: Optional[int] = None,
        user: Optional[str] = None,
        password: Optional[str] = None,
        vhost: Optional[str] = None,
    ):
        """Initialize RabbitMQ client."""
        self.host = host or settings.rabbitmq_host
        self.port = port or settings.rabbitmq_port
        self.user = user or settings.rabbitmq_user
        self.password = password or settings.rabbitmq_password
        self.vhost = vhost or settings.rabbitmq_vhost
        self.exchange = settings.rabbitmq_exchange
        self.routing_key = settings.rabbitmq_routing_key
        self.queue = settings.rabbitmq_queue
        self.connection: Optional[pika.BlockingConnection] = None
        self.channel: Optional[pika.channel.Channel] = None
        self.logger = logger.bind(service="rabbitmq_client")

    def connect(self, max_retries: int = 5, retry_delay: int = 5) -> None:
        """Connect to RabbitMQ with retry logic."""
        credentials = pika.PlainCredentials(self.user, self.password)
        parameters = pika.ConnectionParameters(
            host=self.host,
            port=self.port,
            virtual_host=self.vhost,
            credentials=credentials,
            heartbeat=600,
            blocked_connection_timeout=300,
        )

        for attempt in range(max_retries):
            try:
                self.logger.info(
                    "Attempting to connect to RabbitMQ",
                    attempt=attempt + 1,
                    host=self.host,
                    port=self.port,
                )

                self.connection = pika.BlockingConnection(parameters)
                self.channel = self.connection.channel()

                # Declare exchange
                self.channel.exchange_declare(
                    exchange=self.exchange, exchange_type="direct", durable=True
                )

                # Declare Dead Letter Queue (DLQ) first
                dlq_name = f"{self.queue}_dlq"
                self.channel.queue_declare(queue=dlq_name, durable=True)

                # Declare main queue with Dead Letter Queue configuration
                # This matches the Go Worker configuration
                self.channel.queue_declare(
                    queue=self.queue,
                    durable=True,
                    arguments={
                        "x-dead-letter-exchange": "",  # Use default exchange
                        "x-dead-letter-routing-key": dlq_name,
                    },
                )

                # Bind queue to exchange
                self.channel.queue_bind(
                    exchange=self.exchange,
                    queue=self.queue,
                    routing_key=self.routing_key,
                )

                self.logger.info(
                    "Successfully connected to RabbitMQ",
                    host=self.host,
                    exchange=self.exchange,
                    queue=self.queue,
                )
                return

            except (AMQPConnectionError, AMQPChannelError) as e:
                self.logger.warning(
                    "Failed to connect to RabbitMQ",
                    attempt=attempt + 1,
                    error=str(e),
                )
                if attempt < max_retries - 1:
                    time.sleep(retry_delay * (attempt + 1))
                else:
                    self.logger.error(
                        "Failed to connect to RabbitMQ after max retries",
                        max_retries=max_retries,
                        error=str(e),
                    )
                    raise

    def disconnect(self) -> None:
        """Disconnect from RabbitMQ."""
        try:
            if self.connection and not self.connection.is_closed:
                self.connection.close()
                self.logger.info("Disconnected from RabbitMQ")
        except Exception as e:
            self.logger.error("Error disconnecting from RabbitMQ", error=str(e))

    def is_connected(self) -> bool:
        """Check if connected to RabbitMQ."""
        return (
            self.connection is not None
            and not self.connection.is_closed
            and self.channel is not None
            and self.channel.is_open
        )

    def publish(self, message: dict, routing_key: Optional[str] = None, trace_id: Optional[str] = None) -> bool:
        """Publish message to RabbitMQ."""
        if not self.is_connected():
            self.logger.warning("Not connected to RabbitMQ, attempting to reconnect")
            try:
                self.connect()
            except Exception as e:
                self.logger.error("Failed to reconnect to RabbitMQ", error=str(e))
                return False

        try:
            routing_key = routing_key or self.routing_key
            message_body = json.dumps(message, default=str)
            
            # Prepare headers for trace_id propagation
            headers = {}
            if trace_id:
                headers['trace_id'] = trace_id
            
            properties = pika.BasicProperties(
                delivery_mode=2,  # Make message persistent
                content_type="application/json",
                timestamp=int(time.time()),
                headers=headers if headers else None,
            )

            self.channel.basic_publish(
                exchange=self.exchange,
                routing_key=routing_key,
                body=message_body,
                properties=properties,
                mandatory=True,
            )

            self.logger.info(
                "Message published successfully",
                exchange=self.exchange,
                routing_key=routing_key,
                message_size=len(message_body),
            )
            return True

        except Exception as e:
            self.logger.error(
                "Failed to publish message",
                error=str(e),
                exc_info=True,
            )
            return False


