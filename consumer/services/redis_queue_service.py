import redis
from consumer.utils.settings import REDIS_HOST, REDIS_PORT, QUEUE_NAME


class RedisQueueService:
    def __init__(self):
        self.client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0)

    def consume_message(self):
        """
        BRPOP = bloqueia até chegar mensagem
        Retorna (queue_name, message)
        """
        result = self.client.brpop(QUEUE_NAME)
        if result:
            queue, message = result
            return message.decode("utf-8")
        return None
