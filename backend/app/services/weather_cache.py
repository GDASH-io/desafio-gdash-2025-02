import asyncio
import json
from redis.asyncio import Redis


class WeatherCache:
    def __init__(self):
        self.redis = Redis(host="localhost", port=6379, decode_responses=True)
        self.cache_key = "weather:data"
        self.subscribers = set()

    async def set_cache(self, data: dict):
        await self.redis.set(self.cache_key, json.dumps(data))

        for ws in list(self.subscribers):
            try:
                await ws.send_json(data)
            except:
                self.subscribers.remove(ws)

    async def get_data(self):
        raw = await self.redis.get(self.cache_key)
        if raw:
            return json.loads(raw)
        return None

    async def subscribe(self, websocket):
        self.subscribers.add(websocket)


weather_cache = WeatherCache()
