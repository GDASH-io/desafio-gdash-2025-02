import pika
import json
from .config import RABBITMQ_URL, QUEUE_NAME

class RabbitMQClient:
    def __init__(self):
        params = pika.URLParameters(RABBITMQ_URL)
        self.connection = pika.BlockingConnection(params)
        self.channel = self.connection.channel()

        self.channel.queue_declare(queue=QUEUE_NAME, durable=True)

    def publish(self, data: dict):
        self.channel.basic_publish(
            exchange="",
            routing_key=QUEUE_NAME,
            body=json.dumps(data),
            properties=pika.BasicProperties(
                delivery_mode=2,
            )
        )

    def close(self):
        self.connection.close()


