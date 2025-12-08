import requests
from datetime import datetime


class WeatherService:
    def collect_weather(self):
        url = "https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current_weather=true"
        response = requests.get(url).json()

        data = {
            "temperature": response["current_weather"]["temperature"],
            "humidity": 60,
            "wind_speed": response["current_weather"]["windspeed"],
            "condition": "unknown",
            "timestamp": datetime.utcnow().isoformat()
        }

        return data
