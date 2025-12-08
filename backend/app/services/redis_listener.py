import asyncio
import json
from redis.asyncio import Redis
from backend.app.services.weather_cache import weather_cache

redis_client = Redis(host="localhost", port=6379, decode_responses=True)


async def start_redis_listener():
    pubsub = redis_client.pubsub()
    await pubsub.subscribe("weather_channel")

    print("[Redis Listener] Escutando canal weather_channel...")

    async for message in pubsub.listen():
        if message["type"] == "message":
            data = json.loads(message["data"])
            print("[Redis Listener] Nova atualização recebida:", data)
            await weather_cache.set_cache(data)
