from weather_api import fetch_weather
import json
import pika
import os

# Read RabbitMQ config from environment, fall back to localhost/admin
RABBITMQ_HOST = os.environ.get("RABBITMQ_HOST", "localhost")
RABBITMQ_USER = os.environ.get("RABBITMQ_USER", "admin")
RABBITMQ_PASSWORD = os.environ.get("RABBITMQ_PASSWORD", "admin")
QUEUE_NAME = os.environ.get("QUEUE_NAME", "weather_queue")


def publish_weather_data():
  print("\n Fetching weather data...")

  data = fetch_weather()
  if not data:
    print("No data returned from API. Aborting publish.")
    return

  try:
    credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)

    connection = pika.BlockingConnection(
      pika.ConnectionParameters(
        host=RABBITMQ_HOST, 
        credentials=credentials
      )
    )
    channel = connection.channel()

    channel.queue_declare(
      queue=QUEUE_NAME, 
      durable=True, 
      arguments={
        "x-dead-letter-exchange": "weather_dlx",
        "x-dead-letter-routing-key": "weather_dlq"
      }
    )

    # Publish the message to the queue
    channel.basic_publish(
      exchange="",
      routing_key=QUEUE_NAME,
      body=json.dumps(data),
      properties=pika.BasicProperties(
        delivery_mode=2,  # Make message persistent
      )
    )

    print("Message sent to RabbitMQ queue.")

    connection.close()

  except Exception as e:
    print(f"Error publishing: {e}")