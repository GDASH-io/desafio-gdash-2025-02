#sends data to queue
import pika
import json
import os

RABBIT_HOST = os.getenv("RABBIT_HOST", "localhost")
RABBIT_PORT = int(os.getenv("RABBIT_PORT", 5672))
RABBIT_USER = os.getenv("RABBIT_USER", "guest")
RABBIT_PASSWORD = os.getenv("RABBIT_PASSWORD", "guest")
QUEUE_NAME = os.getenv("QUEUE_NAME", "weather-data")


def send_to_queue(data: dict) -> None:
    connection = None
    
    try:
        credentials = pika.PlainCredentials(RABBIT_USER, RABBIT_PASSWORD)
        
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(
                host=RABBIT_HOST,
                port=RABBIT_PORT,
                credentials=credentials
            )
        )
        
        channel = connection.channel()
        
        channel.queue_declare(queue=QUEUE_NAME, durable=True)
        channel.basic_publish(
            exchange="",
            routing_key=QUEUE_NAME,
            body=json.dumps(data),
            properties=pika.BasicProperties(
                delivery_mode=2, 
            )
        )

        print(f"[✓] Sent to queue '{QUEUE_NAME}': {data.get('condition', 'N/A')} - {data.get('temperature', 'N/A')}°C")
        
    except Exception as e:
        print(f"[✗] Failed to send to queue: {e}")
        raise
        
    finally:
        if connection and not connection.is_closed:
            connection.close()
