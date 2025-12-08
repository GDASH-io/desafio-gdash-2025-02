from producer.services.redis_queue_service import RedisQueueService
from producer.worker import ProducerWorker

if __name__ == "__main__":
    queue = RedisQueueService()
    worker = ProducerWorker(queue)
    worker.start()
