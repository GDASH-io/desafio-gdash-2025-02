import json
import pika 

RABBITMQ_HOST = "localhost"
RABBITMQ_USER = "admin"
RABBITMQ_PASSWORD = "admin"
QUEUE_NAME = "weather_queue"

def main():
  credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)

  connection = pika.BlockingConnection(
    pika.ConnectionParameters(
      host=RABBITMQ_HOST, 
      credentials=credentials
    )
  )
  channel = connection.channel()
  # Ensure the queue exists
  channel.queue_declare(queue=QUEUE_NAME, durable=True)

  # Test message (JSON)
  message = {
    "temperature": 25.3,
    "humidity": 60,
    "wind_speed": 4.1,
    "condition": "clear",
    "source": "python_test"
  }

  # Publish the message to the queue
  channel.basic_publish(
    exchange="",
    routing_key=QUEUE_NAME,
    body=json.dumps(message),
    properties=pika.BasicProperties(
      delivery_mode=2,  # Make message persistent
    )
  )

  print("Message sent to RabbitMQ queue.")

  connection.close()

if __name__ == "__main__":
  main()