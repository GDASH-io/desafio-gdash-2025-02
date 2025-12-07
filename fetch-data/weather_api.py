import requests
import json

LATITUDE = -23.2237
LONGITUDE = -45.9009

API_URL = (
    "https://api.open-meteo.com/v1/forecast"
    f"?latitude={LATITUDE}&longitude={LONGITUDE}"
    "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,"
    "weather_code,precipitation,precipitation_probability"
    "&hourly=temperature_2m&forecast_days=1"
    "&timezone=America%2FSao_Paulo"
)

def fetch_weather():
  print(">>> Script started in api call")

  try:
    response = requests.get(API_URL, timeout=10)
    response.raise_for_status()
    
    data = response.json()
    current = data.get("current", {})
    hourly = data.get("hourly", {})

    # Extract forecast data
    forecast = []
    hourly_times = hourly.get("time", [])
    hourly_temps = hourly.get("temperature_2m", [])
    
    for time, temp in zip(hourly_times, hourly_temps):
      forecast.append({
        "hour": int(time.split("T")[1].split(":")[0]),
        "temperature": temp
      })

    result = {
      "temperature": current.get("temperature_2m"),
      "humidity": current.get("relative_humidity_2m"),
      "wind_speed": current.get("wind_speed_10m"),
      "weather_code": current.get("weather_code"),
      "precipitation_mm": current.get("precipitation"), 
      "rain_probability": current.get("precipitation_probability"),
      "timestamp": current.get("time"),
      "forecast": forecast,
      "source": "open-meteo"
    }

    return result
  
  except Exception as e:
    print(f"Error fetching weather data: {e}")
    return None
