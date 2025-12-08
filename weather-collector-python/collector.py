import os
import json
import time
import requests
import pika
import schedule
import logging
from datetime import datetime
from dotenv import load_dotenv

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

logging.getLogger('pika').setLevel(logging.WARNING)

load_dotenv()

LATITUDE = os.getenv('LATITUDE', '-23.5505')
LONGITUDE = os.getenv('LONGITUDE', '-46.6333')
LOCATION_NAME = os.getenv('LOCATION_NAME', 'São Paulo')
RABBITMQ_HOST = os.getenv('RABBITMQ_HOST', 'localhost')
RABBITMQ_PORT = int(os.getenv('RABBITMQ_PORT', '5672'))
RABBITMQ_USER = os.getenv('RABBITMQ_USER', 'admin')
RABBITMQ_PASSWORD = os.getenv('RABBITMQ_PASSWORD', 'admin123')
RABBITMQ_QUEUE = os.getenv('RABBITMQ_QUEUE', 'weather_data')
COLLECTION_INTERVAL = int(os.getenv('COLLECTION_INTERVAL', '60'))


class WeatherCollector:
    def __init__(self):
        self.connection = None
        self.channel = None
        self.max_retries = 5
        self.retry_delay = 5
        self.connect_rabbitmq_with_retry()

    def connect_rabbitmq_with_retry(self):
        for attempt in range(1, self.max_retries + 1):
            try:
                logger.info(f"Tentando conectar ao RabbitMQ... (tentativa {attempt}/{self.max_retries})")
                logger.info(f"Host: {RABBITMQ_HOST}, Port: {RABBITMQ_PORT}, User: {RABBITMQ_USER}")
                
                credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
                parameters = pika.ConnectionParameters(
                    host=RABBITMQ_HOST,
                    port=RABBITMQ_PORT,
                    credentials=credentials,
                    heartbeat=600,
                    blocked_connection_timeout=300,
                    connection_attempts=3,
                    retry_delay=2,
                    socket_timeout=10
                )
                
                self.connection = pika.BlockingConnection(parameters)
                self.channel = self.connection.channel()

                self.channel.queue_declare(queue=RABBITMQ_QUEUE, durable=True)
                logger.info(f"Conectado ao RabbitMQ em {RABBITMQ_HOST}:{RABBITMQ_PORT}")
                logger.info(f"Fila '{RABBITMQ_QUEUE}' declarada")
                return
                
            except Exception as e:
                logger.error(f"Erro ao conectar ao RabbitMQ: {e}")
                if attempt < self.max_retries:
                    wait_time = self.retry_delay * attempt
                    logger.info(f"Aguardando {wait_time}s antes de tentar novamente...")
                    time.sleep(wait_time)
                else:
                    logger.error("Número máximo de tentativas atingido. Encerrando...")
                    raise

    def connect_rabbitmq(self):
        try:
            credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
            parameters = pika.ConnectionParameters(
                host=RABBITMQ_HOST,
                port=RABBITMQ_PORT,
                credentials=credentials,
                heartbeat=600,
                blocked_connection_timeout=300,
                connection_attempts=3,
                retry_delay=2,
                socket_timeout=10
            )
            self.connection = pika.BlockingConnection(parameters)
            self.channel = self.connection.channel()
            self.channel.queue_declare(queue=RABBITMQ_QUEUE, durable=True)
            logger.info(f"Reconectado ao RabbitMQ")
        except Exception as e:
            logger.error(f"Erro ao reconectar ao RabbitMQ: {e}")
            raise

    def fetch_weather_data(self):
        try:
            url = "https://api.open-meteo.com/v1/forecast"
            params = {
                'latitude': LATITUDE,
                'longitude': LONGITUDE,
                'current': 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m',
                'timezone': 'America/Sao_Paulo'
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            current = data.get('current', {})
            
            weather_data = {
                'location': LOCATION_NAME,
                'latitude': float(LATITUDE),
                'longitude': float(LONGITUDE),
                'timestamp': datetime.now().isoformat(),
                'temperature': current.get('temperature_2m'),
                'apparent_temperature': current.get('apparent_temperature'),
                'humidity': current.get('relative_humidity_2m'),
                'precipitation': current.get('precipitation'),
                'rain': current.get('rain'),
                'weather_code': current.get('weather_code'),
                'wind_speed': current.get('wind_speed_10m'),
                'wind_direction': current.get('wind_direction_10m'),
            }
            
            logger.info(f"✓ Dados coletados: Temp={weather_data['temperature']}°C, Umidade={weather_data['humidity']}%")
            return weather_data
            
        except Exception as e:
            logger.error(f"✗ Erro ao buscar dados climáticos: {e}")
            return None

    def send_to_queue(self, data):
        try:
            if not self.channel or self.connection.is_closed:
                logger.warning("Conexão com RabbitMQ fechada. Reconectando...")
                self.connect_rabbitmq()
            
            message = json.dumps(data)
            self.channel.basic_publish(
                exchange='',
                routing_key=RABBITMQ_QUEUE,
                body=message,
                properties=pika.BasicProperties(
                    delivery_mode=2,
                    content_type='application/json'
                )
            )
            logger.info(f"✓ Dados enviados para a fila '{RABBITMQ_QUEUE}'")
            
        except Exception as e:
            logger.error(f"✗ Erro ao enviar dados para a fila: {e}")
            try:
                logger.info("Tentando reconectar e reenviar...")
                self.connect_rabbitmq()
                self.send_to_queue(data)
            except Exception as retry_error:
                logger.error(f"Falha ao reconectar e reenviar: {retry_error}")

    def collect_and_send(self):
        logger.info(f"═══ Iniciando coleta de dados climáticos - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} ═══")
        
        weather_data = self.fetch_weather_data()
        if weather_data:
            self.send_to_queue(weather_data)
        else:
            logger.warning("Nenhum dado para enviar")

    def start(self):
        logger.info("=" * 60)
        logger.info("Weather Collector - Python")
        logger.info("=" * 60)
        logger.info(f"Localização: {LOCATION_NAME}")
        logger.info(f"Coordenadas: {LATITUDE}, {LONGITUDE}")
        logger.info(f"Intervalo de coleta: {COLLECTION_INTERVAL} minutos")
        logger.info(f"RabbitMQ: {RABBITMQ_HOST}:{RABBITMQ_PORT}")
        logger.info(f"Fila: {RABBITMQ_QUEUE}")
        logger.info("=" * 60)
        
        self.collect_and_send()
        
        # coletas periódicas
        schedule.every(COLLECTION_INTERVAL).minutes.do(self.collect_and_send)
        
        try:
            while True:
                schedule.run_pending()
                time.sleep(1)
        except KeyboardInterrupt:
            logger.info("\n✓ Encerrando graciosamente...")
            if self.connection and not self.connection.is_closed:
                self.connection.close()
            logger.info("✓ Conexões fechadas.")


if __name__ == "__main__":
    collector = WeatherCollector()
    collector.start()
