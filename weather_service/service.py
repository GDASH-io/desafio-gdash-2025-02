import os
import json
import time
import requests
import schedule
import pika
from dotenv import load_dotenv

# Carrega .env
load_dotenv()

API_KEY = os.getenv("OPENWEATHER_API_KEY")
LAT = os.getenv("LAT")
LON = os.getenv("LON")
RABBITMQ_URL = os.getenv("RABBITMQ_URL")
QUEUE_NAME = os.getenv("QUEUE_NAME")


def fetch_weather():
    """Busca dados do clima atual no OpenWeather."""
    url = (
        f"https://api.openweathermap.org/data/2.5/weather"
        f"?lat={LAT}&lon={LON}&units=metric&lang=pt_br&APPID={API_KEY}"
    )

    response = requests.get(url)
    data = response.json()

    normalized = {
        "city": data.get("name"),
        "country": data.get("sys", {}).get("country"),
        "temperature": data.get("main", {}).get("temp"),
        "humidity": data.get("main", {}).get("humidity"),
        "windSpeed": data.get("wind", {}).get("speed"),
        "skyCondition": data.get("weather", [{}])[0].get("description"),
        "rainProbability": None,  # Não disponível na API /weather
        "timestamp": data.get("dt"),
    }

    print("📦 Dados normalizados:")
    print(json.dumps(normalized, indent=2, ensure_ascii=False))

    send_to_queue(normalized)


def send_to_queue(data):
    """Envia JSON para RabbitMQ com retry."""
    for attempt in range(10):
        try:
            connection = pika.BlockingConnection(pika.URLParameters(RABBITMQ_URL))
            channel = connection.channel()
            channel.queue_declare(queue=QUEUE_NAME, durable=True)

            message = json.dumps(data)
            channel.basic_publish(
                exchange="",
                routing_key=QUEUE_NAME,
                body=message,
                properties=pika.BasicProperties(delivery_mode=2),
            )

            print(f"📨 Enviado para fila '{QUEUE_NAME}'")
            connection.close()
            return
        except Exception as e:
            print(f"⚠️ Falha ao conectar no RabbitMQ (tentativa {attempt+1}/10). Erro: {e}")
            time.sleep(3)

    print("❌ Não foi possível conectar ao RabbitMQ após várias tentativas.")


def job():
    print("\n🔄 Executando coleta...")
    fetch_weather()


print("🚀 Iniciando o serviço de clima...")

# 👉 1. Executa imediatamente ao iniciar
job()

# 👉 2. Agenda para rodar depois (por exemplo, a cada 1 hora)
schedule.every(5).minutes.do(job)

print("⏳ Cron iniciado. Aguardando próxima execução...")

# 👉 3. Loop infinito do scheduler
while True:
    schedule.run_pending()
    time.sleep(1)
