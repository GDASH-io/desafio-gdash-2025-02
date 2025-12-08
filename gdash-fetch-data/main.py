import pika
import json
import time
import os
import requests
from datetime import datetime

RABBITMQ_HOST = 'localhost'
QUEUE_NAME = 'weather_data_queue'

BASE_URL = "https://api.open-meteo.com/v1/forecast"


LOCATIONS = [
    {"city": "Ponta Grossa", "lat": -25.0994, "lon": -50.1583},
    # {"city": "São Paulo", "lat": -23.5505, "lon": -46.6333},
    # {"city": "Curitiba", "lat": -25.4284, "lon": -49.2733},
    # {"city": "Londres", "lat": 51.5074, "lon": -0.1278},
    # {"city": "Nova York", "lat": 40.7128, "lon": -74.0060},
]

def connect_to_rabbitmq():
    rabbitmq_host = os.getenv('RABBITMQ_HOST', 'rabbitmq')
    
    while True:
        try:
            print(f"⏳ Tentando conectar ao RabbitMQ em '{rabbitmq_host}'...")
            
            connection = pika.BlockingConnection(
                pika.ConnectionParameters(host=rabbitmq_host)
            )
            
            print("✅ Conectado ao RabbitMQ com sucesso!")
            return connection
            
        except pika.exceptions.AMQPConnectionError:
            print("❌ Falha na conexão (RabbitMQ ainda não está pronto).")
            print("💤 Aguardando 5 segundos antes de tentar de novo...")
            time.sleep(5)

def get_real_weather(city, lat, lon):

    try:
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code",
            "daily": "precipitation_probability_max",
            "hourly": "precipitation_probability",
            "timezone": "America/Sao_Paulo"
        }
        
        response = requests.get(BASE_URL, params=params, timeout=5)
        response.raise_for_status()
        
        data = response.json()
        current = data.get("current", {})
        print(data)
        return {
            "city": city,
            "temperature": current.get("temperature_2m"),
            "humidity": current.get("relative_humidity_2m"),
            "timestamp": datetime.now().isoformat(),
            "windSpeed": current.get("wind_speed_10m"),
            "windDirection": current.get("wind_direction_10m"),
            "windGusts": current.get("wind_gusts_10m"),
            "weatherCode": current.get("weather_code"),
            "precipitationProbabilityHourly": json.dumps(data.get("hourly")),
            "precipitationProbabilityDaily": json.dumps(data.get("daily"))
        }
        
    except requests.RequestException as e:
        print(f" [!] Erro ao buscar dados para {city}: {e}")
        return None

def main():
    connection = connect_to_rabbitmq()
    channel = connection.channel()
    channel.queue_declare(queue=QUEUE_NAME, durable=True)

    print(f" [*] Coletor Climático Iniciado via Open-Meteo. Enviando para '{QUEUE_NAME}'...")

    try:
        while True:
            for loc in LOCATIONS:
                weather_data = get_real_weather(loc["city"], loc["lat"], loc["lon"])
                
                if weather_data:

                    body = json.dumps(weather_data)

                    channel.basic_publish(
                        exchange='',
                        routing_key=QUEUE_NAME,
                        body=body,
                        properties=pika.BasicProperties(delivery_mode=2)
                    )
                    
                    print(f" [x] Enviado (Real): {weather_data['city']} | {weather_data['temperature']}°C | {weather_data['humidity']}% | {weather_data['timestamp']}") 
                    print(f" [x] Enviado (Real): {weather_data['city']} | {weather_data['windSpeed']}m/s | {weather_data['windDirection']}° | {weather_data['windGusts']}m/s | {weather_data['weatherCode']}")
                   
                time.sleep(2) 
            
            print(" --- Ciclo concluído. Aguardando 10 segundos... ---")
            time.sleep(60*10)
            # 10 minutos
            # time.sleep(60*60*24)
            # 1 dia

    except KeyboardInterrupt:
        print("Encerrando coletor...")
        connection.close()

if __name__ == '__main__':
    main()