import pika
import json
import os
from dotenv import load_dotenv

RABBIT_HOST = os.getenv("RABBIT_HOST")
RABBIT_USER = os.getenv("RABBIT_USER")
RABBIT_PASS = os.getenv("RABBIT_PASS")
QUEUE_NAME = os.getenv("RABBIT_QUEUE")


def queue(data):
    connection_parameters = pika.ConnectionParameters(
        host=RABBIT_HOST,
        port=5672,
        credentials=pika.PlainCredentials(
            username=RABBIT_USER,
            password=RABBIT_PASS
        )
    )

    channel = pika.BlockingConnection(connection_parameters).channel()
    channel.queue_declare(queue=QUEUE_NAME,durable=True)
    message = json.dumps(data)
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_NAME,
         body=json.dumps(data),
        properties=pika.BasicProperties(delivery_mode=2)
    )
    print(f"sent to queue: {data}")
    channel.connection.close()

