import os
import json
import time
import requests
import redis
import schedule
from datetime import datetime
import pytz

REDIS_HOST = os.getenv('REDIS_HOST', 'localhost')
REDIS_PORT = int(os.getenv('REDIS_PORT', 6379))
QUEUE_KEY = os.getenv('QUEUE_KEY', 'weather_tasks')

LAT = os.getenv('LATITUDE', '-15.79')
LON = os.getenv('LONGITUDE', '-47.88')
INTERVALO = int(os.getenv('COLLECT_INTERVAL', 60)) # Em minutos

def get_condition_string(code):
    codes = {
        0: "Céu limpo",
        1: "Principalmente limpo", 2: "Parcialmente nublado", 3: "Nublado",
        45: "Nevoeiro", 48: "Nevoeiro com geada",
        51: "Garoa leve", 53: "Garoa moderada", 55: "Garoa densa",
        61: "Chuva fraca", 63: "Chuva moderada", 65: "Chuva forte",
        80: "Pancadas de chuva leves", 81: "Pancadas de chuva moderadas", 82: "Pancadas de chuva violentas",
        95: "Tempestade: Leve ou moderada", 96: "Tempestade com granizo leve", 99: "Tempestade com granizo forte"
    }
    return codes.get(code, "Condição desconhecida")

def fetch_weather_data():
    print(f"[{datetime.now()}] Iniciando coleta de dados...")
    
    try:
        r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0)
      
        url = (
            f"https://api.open-meteo.com/v1/forecast?"
            f"latitude={LAT}&longitude={LON}&"
            f"current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&"
            f"hourly=precipitation_probability&"
            f"timezone=America%2FSao_Paulo"
        )

        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()

        current = data.get('current', {})
        
        now = datetime.now(pytz.timezone('America/Sao_Paulo'))
        current_hour_str = now.strftime('%Y-%m-%dT%H:00')
        
        hourly_times = data.get('hourly', {}).get('time', [])
        hourly_probs = data.get('hourly', {}).get('precipitation_probability', [])
        
        rain_prob = 0
        try:
            index = hourly_times.index(current_hour_str)
            rain_prob = hourly_probs[index]
        except ValueError:
            rain_prob = 0 

        payload = {
            "source": "open-meteo",
            "collected_at": now.isoformat(),
            "location": {
                "lat": float(LAT),
                "lon": float(LON)
            },
            "weather": {
                "temperature": current.get('temperature_2m'), # Graus Celsius
                "humidity": current.get('relative_humidity_2m'), # Porcentagem
                "wind_speed": current.get('wind_speed_10m'), # km/h
                "condition_code": current.get('weather_code'),
                "condition_text": get_condition_string(current.get('weather_code')),
                "rain_probability": rain_prob # Porcentagem
            }
        }

        r.rpush(QUEUE_KEY, json.dumps(payload))
        print(f"✅ Dados enviados para fila '{QUEUE_KEY}': {payload['weather']['temperature']}°C, {payload['weather']['condition_text']}")

    except Exception as e:
        print(f"❌ Erro ao coletar/enviar dados: {e}")

def main():
    print(f"Service Collector Iniciado. Coletando a cada {INTERVALO} minutos.")
    print(f"Alvo: Lat {LAT}, Lon {LON}")
    
    fetch_weather_data()
    
    schedule.every(INTERVALO).minutes.do(fetch_weather_data)

    while True:
        schedule.run_pending()
        time.sleep(1)

if __name__ == "__main__":
    main()