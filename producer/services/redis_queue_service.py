import logging
import redis
import json
from ..utils.settings import REDIS_HOST, REDIS_PORT, QUEUE_NAME


logger = logging.getLogger("RedisQueue")
logger.setLevel(logging.INFO)


class RedisQueueService:
    def __init__(self):
        self.client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0)

    def enqueue_weather_data(self, data):
        # Converter corretamente para JSON
        json_data = json.dumps(data)

        self.client.lpush(QUEUE_NAME, json_data)
        logger.info(
            f"Enqueued data into Redis queue '{QUEUE_NAME}': {json_data}")
