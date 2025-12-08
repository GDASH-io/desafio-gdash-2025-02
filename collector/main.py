import os
import json
import time
import httpx
import pika
from dotenv import load_dotenv

load_dotenv()

RABBITMQ_URL = os.getenv('RABBITMQ_URL', 'amqp://guest:guest@rabbitmq:5672/')
LAT = float(os.getenv('LATITUDE', '-23.5505'))
LON = float(os.getenv('LONGITUDE', '-46.6333'))
LOCATION = os.getenv('LOCATION', 'São Paulo, BR')
INTERVAL = int(os.getenv('COLLECT_INTERVAL_MINUTES', '60'))

def publish(payload: dict):
    params = pika.URLParameters(RABBITMQ_URL)
    conn = pika.BlockingConnection(params)
    ch = conn.channel()
    ch.queue_declare(queue='weather_logs', durable=True)
    body = json.dumps(payload).encode('utf-8')
    ch.basic_publish(exchange='', routing_key='weather_logs', body=body,
                     properties=pika.BasicProperties(delivery_mode=2))
    conn.close()

def collect_once():
    url = (
        f'https://api.open-meteo.com/v1/forecast?latitude={LAT}&longitude={LON}'
        '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&'
        'hourly=precipitation_probability&timezone=auto'
    )
    with httpx.Client(timeout=10) as client:
        r = client.get(url)
        data = r.json()
        current = data.get('current', {})
        ts = current.get('time')
        payload = {
            'location': LOCATION,
            'temperature': float(current.get('temperature_2m', 0) or 0),
            'humidity': float(current.get('relative_humidity_2m', 0) or 0),
            'windSpeed': float(current.get('wind_speed_10m', 0) or 0),
            'condition': 'precipitation' if float(current.get('precipitation', 0) or 0) > 0 else 'clear',
            'precipitationProbability': float((data.get('hourly', {}).get('precipitation_probability', [0]) or [0])[0] or 0),
            'timestamp': ts or time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        }
        publish(payload)

def main():
    while True:
        try:
            collect_once()
        except Exception:
            pass
        time.sleep(INTERVAL * 60)

if __name__ == '__main__':
    main()

