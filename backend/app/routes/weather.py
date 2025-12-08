from fastapi import APIRouter
from backend.app.services.weather_cache import weather_cache

router = APIRouter()


@router.get("/weather")
async def get_weather():
    data = await weather_cache.get_data()
    return data or {"error": "Sem dados no cache"}
