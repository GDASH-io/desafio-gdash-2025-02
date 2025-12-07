import json
import aio_pika
from aio_pika import Message, DeliveryMode, ExchangeType
from tenacity import retry, stop_after_attempt, wait_exponential, RetryError
from src.config import settings
from src.logger import get_logger

logger = get_logger("RabbitMQProducer")

class RabbitProducer:
    def __init__(self):
        self.url = settings.RABBITMQ_URL
        self.exchange_name = "weather_exchange"
        self.routing_key = "weather.reading"
        self.connection = None
        self.channel = None
        self.exchange = None

    @retry(
        stop=stop_after_attempt(10),
        wait=wait_exponential(multiplier=1, min=1, max=10),
        reraise=True
    )
    async def connect(self):
        if self.connection and not self.connection.is_closed:
            logger.debug("Connection already active, skipping connect.")
            return

        logger.info("Trying to connect to RabbitMQ...")

        try:
            self.connection = await aio_pika.connect_robust(self.url)
            self.channel = await self.connection.channel()

            self.exchange = await self.channel.declare_exchange(
                self.exchange_name,
                ExchangeType.DIRECT,
                durable=True
            )

            logger.info("Connected to RabbitMQ successfully.")

        except Exception as exc:
            logger.error(
                "Failed to connect to RabbitMQ.",
                extra={"exception": str(exc), "url": self.url}
            )
            raise

    # Retry publishing
    @retry(
        stop=stop_after_attempt(5),
        wait=wait_exponential(multiplier=1, min=1, max=5),
        reraise=True
    )
    async def publish(self, payload: dict):
        if not self.exchange:
            logger.warning("publish() called before connect(). Connecting automatically...")
            await self.connect()

        try:
            body = json.dumps(payload, default=str).encode()
            message = Message(
                body,
                delivery_mode=DeliveryMode.PERSISTENT,
            )

            await self.exchange.publish(message, routing_key=self.routing_key)

            logger.info(
                "Message published to RabbitMQ.",
                extra={"routing_key": self.routing_key, "payload_size": len(body)}
            )

        except Exception as exc:
            logger.error(
                "Error publishing message.",
                extra={"exception": str(exc), "routing_key": self.routing_key}
            )
            raise

    async def close(self):
        logger.info("Closing RabbitMQ connections...")

        try:
            if self.channel and not self.channel.is_closed:
                await self.channel.close()
                logger.debug("Channel closed.")

            if self.connection and not self.connection.is_closed:
                await self.connection.close()
                logger.debug("Connection closed.")

            logger.info("RabbitMQ connections closed successfully.")

        except Exception as exc:
            logger.error(
                "Error while closing RabbitMQ connections.",
                extra={"exception": str(exc)}
            )
