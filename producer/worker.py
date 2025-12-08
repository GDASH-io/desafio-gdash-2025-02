import time
import logging
from producer.services.redis_queue_service import RedisQueueService
from producer.services.weather_service import WeatherService

logger = logging.getLogger("ProducerWorker")
logger.setLevel(logging.INFO)


class ProducerWorker:
    def __init__(self, queue):
        self.queue = queue
        self.weather_service = WeatherService()

    def start(self):
        logger.info("Worker started")
        while True:
            data = self.weather_service.collect_weather()
            self.queue.enqueue_weather_data(data)
            print(f"[Producer] Enviado para fila: {data}")
            time.sleep(5)
