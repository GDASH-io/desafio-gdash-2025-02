from fastapi import APIRouter, WebSocket
from app.services.weather_cache import weather_cache

router = APIRouter()


@router.websocket("/ws/weather")
async def ws_weather(websocket: WebSocket):
    await websocket.accept()

    await weather_cache.subscribe(websocket)

    last = await weather_cache.get_data()
    if last:
        await websocket.send_json(last)

    try:
        while True:
            await websocket.receive_text()
    except:
        pass
