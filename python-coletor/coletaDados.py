import pika
import requests
import json
import time
import os
import logging
from dotenv import load_dotenv

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

load_dotenv()

API_KEY = os.getenv("OPENWEATHER_API_KEY")

LAT = "-25.4284"
LON = "-49.2733"

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
INTERVALO = 3600 

if not API_KEY:
    raise Exception("ERRO: Chave de API não encontrada! Verifique o arquivo .env")

def buscar_dados_brutos():
    try:
        url = f"{BASE_URL}?lat={LAT}&lon={LON}&appid={API_KEY}&units=metric&lang=pt_br"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        logging.error(f"Erro ao conectar na API: {e}")
        return None

def normalizar_dados(dados_brutos):
    try:
        main_data = dados_brutos.get("main", {})
        wind_data = dados_brutos.get("wind", {})
        weather_info = dados_brutos.get("weather", [{}])[0]

        payload = {
            "city": dados_brutos.get("name", "Curitiba"),
            "timestamp": dados_brutos.get("dt", int(time.time())),
            "temp": main_data.get("temp"),
            "feels_like": main_data.get("feels_like"),
            "humidity": main_data.get("humidity"),
            "pressure": main_data.get("pressure"),
            "wind_speed": wind_data.get("speed"),
            "uv_index": 0, 
            "condition": weather_info.get("description", ""),
            "icon": weather_info.get("icon", "")
        }
        
        return payload
    except Exception as e:
        logging.error(f"Erro ao normalizar dados: {e}")
        return None

def enviar_rabbitmq(payload):
    try:
        rabbit_host = os.getenv("RABBITMQ_HOST", "localhost")
        
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=rabbit_host))
        channel = connection.channel()
        
        channel.queue_declare(queue='dados')
        
        mensagem_json = json.dumps(payload)
        
        channel.basic_publish(
            exchange='',
            routing_key='dados',
            body=mensagem_json
        )
        
        logging.info(f"Enviado: {payload['city']} | {payload['temp']}°C | {payload['condition']}")
        connection.close()
    except Exception as e:
        logging.error(f"Erro ao conectar no RabbitMQ: {e}")

if __name__ == "__main__":
    logging.info(f"Serviço de Coleta Iniciado para: {LAT}, {LON}")
    
    while True:
        logging.info("Buscando novos dados...")
        
        dados_brutos = buscar_dados_brutos()
        
        if dados_brutos:
            dados_limpos = normalizar_dados(dados_brutos)
            
            if dados_limpos:
                enviar_rabbitmq(dados_limpos)
        
        logging.info(f"Dormindo por {INTERVALO} segundos...")
        time.sleep(INTERVALO)