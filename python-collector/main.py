import requests
import os
from dotenv import load_dotenv
import schedule
from datetime import datetime
import time

load_dotenv()

import publisher


city = os.getenv("CITY")
api_key = os.getenv("API_KEY")
lang = os.getenv("LANGUE")
kelvin = 273.15
print(lang)
def weather():
    link = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&lang={lang}&units=metric"



    request = requests.get(link)
    data = request.json()
    print(data)

    weathers =  {
        "city": city,
        "timestamp": data["dt"],
        "temperature": data["main"]["temp"],
        "sensation": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "wind_speed": data["wind"]["speed"],
        "condition": data["weather"][0]["description"],
        "icon": data["weather"][0]["icon"]
    }
    print("🌤️ Dados coletados:", weathers)
    publisher.queue(weathers);

weather()


schedule.every(1).hours.do(weather)
print("🚀 Serviço de clima iniciado...")

while True:
    schedule.run_pending()
    time.sleep(1)