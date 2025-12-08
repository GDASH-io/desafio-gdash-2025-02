from __future__ import annotations

import json
import logging
import time
from dataclasses import dataclass
from typing import Any, Dict, Optional

import pika
from pika.adapters.blocking_connection import BlockingChannel
from pika.exceptions import AMQPConnectionError, AMQPError
from pika.spec import BasicProperties

from config import settings

logger = logging.getLogger(__name__)

@dataclass
class RabbitMQConfig:
    host: str
    port: int
    user: str
    password: str
    vhost: str
    queue: str
    exchange: str
    routing_key: str

class RabbitMQProducer:
    def __init__(self, config: RabbitMQConfig) -> None:
        self.config = config
        self._connection: Optional[pika.BlockingConnection] = None
        self._channel: Optional[BlockingChannel] = None

    def connect(self, base_delay: int = 5, max_delay: int = 30) -> None:
        credentials = pika.PlainCredentials(self.config.user, self.config.password)
        params = pika.ConnectionParameters(
            host=self.config.host,
            port=self.config.port,
            virtual_host=self.config.vhost,
            credentials=credentials,
            heartbeat=30,
            blocked_connection_timeout=300,
        )

        attempt = 0
        while True:
            attempt += 1
            logger.info(
                "Conectando ao RabbitMQ",
                extra={
                    "host": self.config.host,
                    "port": self.config.port,
                    "vhost": self.config.vhost,
                    "queue": self.config.queue,
                    "attempt": attempt,
                },
            )
            try:
                self._connection = pika.BlockingConnection(params)
                self._channel = self._connection.channel()
                self._channel.queue_declare(
                    queue=self.config.queue,
                    durable=True,
                )
                logger.info("Conexão com RabbitMQ estabelecida")
                return
            except (AMQPConnectionError, OSError) as exc:
                delay = min(max_delay, base_delay * attempt)
                logger.warning(
                    "Falha ao conectar ao RabbitMQ (tentativa %s), nova tentativa em %ss",
                    attempt,
                    delay,
                    exc_info=exc,
                )
                time.sleep(delay)

    def _ensure_connection(self) -> None:
        if self._connection is None or self._connection.is_closed:
            self.connect()
        if self._channel is None or self._channel.is_closed:
            self._channel = self._connection.channel()
            self._channel.queue_declare(
                queue=self.config.queue,
                durable=True,
            )

    def publish(self, message: Dict[str, Any]) -> None:
        self._ensure_connection()
        assert self._channel is not None

        body = json.dumps(
            message,
            ensure_ascii=False,
            default=str,
        ).encode("utf-8")

        attempts = 0
        while attempts < 2:
            attempts += 1
            try:
                self._channel.basic_publish(
                    exchange=self.config.exchange or "",
                    routing_key=self.config.routing_key or self.config.queue,
                    body=body,
                    properties=BasicProperties(
                        content_type="application/json",
                        delivery_mode=2,
                    ),
                )
                return
            except AMQPError as exc:
                logger.warning(
                    "Erro ao publicar mensagem no RabbitMQ (tentativa %s)",
                    attempts,
                    exc_info=exc,
                )
                self._reset_connection()
                time.sleep(1)
        raise RuntimeError("Falha ao publicar mensagem no RabbitMQ após retries")

    def close(self) -> None:
        if self._channel and not self._channel.is_closed:
            self._channel.close()
        if self._connection and not self._connection.is_closed:
            self._connection.close()

    def pump_events(self) -> None:
        if self._connection and self._connection.is_open:
            try:
                self._connection.process_data_events(time_limit=0)
            except Exception as exc:
                logger.debug("Falha ao processar eventos AMQP", exc_info=exc)

    def _reset_connection(self) -> None:
        if self._channel and not self._channel.is_closed:
            try:
                self._channel.close()
            except Exception:
                pass
        if self._connection and not self._connection.is_closed:
            try:
                self._connection.close()
            except Exception:
                pass
        self._channel = None
        self._connection = None


def build_default_producer() -> RabbitMQProducer:
    cfg = RabbitMQConfig(
        host=settings.rabbitmq_host,
        port=settings.rabbitmq_port,
        user=settings.rabbitmq_user,
        password=settings.rabbitmq_password,
        vhost=settings.rabbitmq_vhost,
        queue=settings.rabbitmq_queue,
        exchange=settings.rabbitmq_exchange,
        routing_key=settings.rabbitmq_routing_key,
    )
    return RabbitMQProducer(cfg)
