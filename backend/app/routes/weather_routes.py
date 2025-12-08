from fastapi import APIRouter
from backend.app.services.redis_listener import redis_client
from fastapi import WebSocket
import asyncio
import json

router = APIRouter()


@router.get("/weather")
async def get_weather():
    data = await redis_client.lrange("weather_queue", 0, 0)
    if not data:
        return {"message": "No data available"}
    return {"weather": data[0]}


@router.websocket("/ws/weather")
async def ws_weather(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await redis_client.lrange("weather_queue", 0, 0)
            if data:
                await websocket.send_text(data[0])
            await asyncio.sleep(3)
    except Exception:
        pass
