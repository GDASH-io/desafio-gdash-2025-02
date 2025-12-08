import os
import time
import json
import pika
import requests

RABBITMQ_URL = os.getenv("RABBITMQ_URL")
LAT = os.getenv("OPEN_METEO_LAT", "-25.0")
LON = os.getenv("OPEN_METEO_LON", "-52.0")
CITY = os.getenv("CITY_NAME", "MinhaCidade")


def get_connection_params():
  return pika.URLParameters(RABBITMQ_URL)


def fetch_weather():
  url = "https://api.open-meteo.com/v1/forecast"
  params = {
      "latitude": LAT,
      "longitude": LON,
      "hourly": "temperature_2m,relativehumidity_2m,precipitation_probability,windspeed_10m",
      "timezone": "auto"
  }
  r = requests.get(url, params=params)
  r.raise_for_status()
  data = r.json()
  # pega o último índice
  hourly = data["hourly"]
  idx = len(hourly["time"]) - 1

  payload = {
      "city": CITY,
      "temperature": hourly["temperature_2m"][idx],
      "humidity": hourly["relativehumidity_2m"][idx],
      "wind_speed": hourly["windspeed_10m"][idx],
      "condition": "unknown",
      "rain_probability": hourly["precipitation_probability"][idx],
      "timestamp": hourly["time"][idx],
  }
  return payload


def send_to_queue(payload):
  params = get_connection_params()
  connection = pika.BlockingConnection(params)
  channel = connection.channel()
  channel.queue_declare(queue="weather_data", durable=True)
  channel.basic_publish(
      exchange="",
      routing_key="weather_data",
      body=json.dumps(payload),
      properties=pika.BasicProperties(
          delivery_mode=2,  # mensagem persistente
      ),
  )
  connection.close()
  print("Mensagem enviada para fila:", payload)


def main():
  while True:
      try:
          payload = fetch_weather()
          send_to_queue(payload)
      except Exception as e:
          print("Erro ao coletar/enviar:", e)
      # para o desafio, deixa 60s para ver funcionar rápido
      time.sleep(60)


if __name__ == "__main__":
  main()
