from consumer.services.redis_queue_service import RedisQueueService
from consumer.services.weather_processor import WeatherProcessor
from consumer.utils.logger import logger
import time


class ConsumerWorker:
    def __init__(self):
        self.queue = RedisQueueService()
        self.processor = WeatherProcessor()

    def start(self):
        logger.info("Worker iniciado. Aguardando mensagens...")

        while True:
            message = self.queue.consume_message()

            if message:
                logger.info(f"Mensagem recebida: {message}")
                self.processor.process(message)

            time.sleep(3)
