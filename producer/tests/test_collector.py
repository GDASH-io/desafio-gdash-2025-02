import pytest, respx, httpx
from src.collector import fetch_open_meteo, fetch_openweather

@respx.mock
@pytest.mark.asyncio
async def test_open_meteo():
    route = respx.get("https://api.open-meteo.com/v1/forecast").mock(return_value=httpx.Response(200, json={"latitude":1,"longitude":2,"current_weather":{}}))
    data = await fetch_open_meteo(1,2)
    assert data["latitude"] == 1
