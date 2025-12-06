import os
import time
import json
import pika
import requests
from datetime import datetime

RABBITMQ_HOST = os.getenv('RABBITMQ_HOST', 'localhost')
RABBITMQ_PORT = int(os.getenv('RABBITMQ_PORT', 5672))
RABBITMQ_USER = os.getenv('RABBITMQ_USER', 'rabbitmq')
RABBITMQ_PASS = os.getenv('RABBITMQ_PASS', 'rabbitmq123')

OPEN_METEO_LATITUDE = float(os.getenv('OPEN_METEO_LATITUDE', -22.8833))
OPEN_METEO_LONGITUDE = float(os.getenv('OPEN_METEO_LONGITUDE', -43.1036))

COLLECTION_INTERVAL = int(os.getenv('COLLECTION_INTERVAL', 3600))

WEATHER_CODE_MAP = {
    0: "Céu limpo", 1: "Principalmente limpo", 2: "Parcialmente nublado",
    3: "Nublado", 45: "Névoa", 48: "Névoa com geada", 51: "Garoa leve",
    53: "Garoa moderada", 55: "Garoa densa", 56: "Garoa congelante leve",
    57: "Garoa congelante densa", 61: "Chuva leve", 63: "Chuva moderada",
    65: "Chuva forte", 66: "Chuva congelante leve", 67: "Chuva congelante forte",
    71: "Neve leve", 73: "Neve moderada", 75: "Neve forte", 77: "Grãos de neve",
    80: "Pancadas de chuva leve", 81: "Pancadas de chuva moderada",
    82: "Pancadas de chuva forte", 85: "Pancadas de neve leve",
    86: "Pancadas de neve forte", 95: "Tempestade",
    96: "Tempestade com granizo leve", 99: "Tempestade com granizo forte"
}


def get_weather_condition(weather_code):
    return WEATHER_CODE_MAP.get(weather_code, "Condição desconhecida")


def connect_rabbitmq(max_retries=5, retry_delay=5):
    credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASS)
    
    for attempt in range(max_retries):
        try:
            print(f"Connecting to RabbitMQ (attempt {attempt + 1}/{max_retries})...")
            connection = pika.BlockingConnection(
                pika.ConnectionParameters(
                    host=RABBITMQ_HOST,
                    port=RABBITMQ_PORT,
                    credentials=credentials,
                    heartbeat=3600,
                    blocked_connection_timeout=300
                )
            )
            channel = connection.channel()
            channel.queue_declare(queue='weather_data', durable=True)
            
            print("Connected to RabbitMQ successfully")
            return connection, channel
            
        except Exception as e:
            print(f"Failed to connect to RabbitMQ: {e}")
            if attempt < max_retries - 1:
                print(f"Retrying in {retry_delay} seconds...")
                time.sleep(retry_delay)
            else:
                print("Max retries reached. Giving up.")
                raise


def ensure_connection(connection, channel):
    try:
        if connection is None or connection.is_closed:
            print("Connection is closed, reconnecting...")
            return connect_rabbitmq()
        
        if channel is None or channel.is_closed:
            print("Channel is closed, recreating...")
            channel = connection.channel()
            channel.queue_declare(queue='weather_data', durable=True)
            return connection, channel
        
        return connection, channel
        
    except Exception as e:
        print(f"Error checking connection: {e}")
        print("Forcing reconnection...")
        return connect_rabbitmq()


def collect_weather_data():
    try:
        url = "https://api.open-meteo.com/v1/forecast"
        
        params = {
            'latitude': OPEN_METEO_LATITUDE,
            'longitude': OPEN_METEO_LONGITUDE,
            'current': ['temperature_2m', 'relative_humidity_2m', 'precipitation', 
                       'weather_code', 'wind_speed_10m'],
            'timezone': 'America/Sao_Paulo'
        }
        
        print(f"Fetching weather data for {OPEN_METEO_LATITUDE}, {OPEN_METEO_LONGITUDE}...")
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        current = data['current']
        
        weather_code = current.get('weather_code', 0)
        weather_condition = get_weather_condition(weather_code)
        
        precipitation = current.get('precipitation', 0)
        rain_probability = min(100, precipitation * 10) if precipitation > 0 else 0
        
        weather_data = {
            'location': 'Niterói, RJ',
            'latitude': OPEN_METEO_LATITUDE,
            'longitude': OPEN_METEO_LONGITUDE,
            'temperature': current.get('temperature_2m', 0),
            'humidity': current.get('relative_humidity_2m', 0),
            'windSpeed': current.get('wind_speed_10m', 0),
            'weatherCondition': weather_condition,
            'rainProbability': rain_probability,
            'timestamp': datetime.now().isoformat()
        }
        
        print(f"Weather data collected: {weather_data['temperature']}°C, "
              f"{weather_data['humidity']}% humidity, {weather_data['weatherCondition']}")
        
        return weather_data
        
    except requests.exceptions.RequestException as e:
        print(f"API request failed: {e}")
        return None
    except Exception as e:
        print(f"Unexpected error: {e}")
        return None


def send_to_queue(connection, channel, data, max_retries=3):
    for attempt in range(1, max_retries + 1):
        try:
            connection, channel = ensure_connection(connection, channel)
            
            message = json.dumps(data)
            channel.basic_publish(
                exchange='',
                routing_key='weather_data',
                body=message,
                properties=pika.BasicProperties(delivery_mode=2)
            )
            
            print("Data sent to queue successfully")
            return True, connection, channel
            
        except Exception as e:
            print(f"Failed to send data (attempt {attempt}/{max_retries}): {e}")
            
            try:
                if connection and not connection.is_closed:
                    connection.close()
            except:
                pass
            
            if attempt < max_retries:
                print(f"Retrying in 5 seconds...")
                time.sleep(5)
                try:
                    connection, channel = connect_rabbitmq()
                except:
                    pass
            else:
                print("Warning: Failed to send data after all retries")
                return False, None, None
    
    return False, connection, channel


def main():
    print("=" * 60)
    print("Weather Collector Service")
    print("=" * 60)
    print(f"Location: Niterói, RJ ({OPEN_METEO_LATITUDE}, {OPEN_METEO_LONGITUDE})")
    print(f"Collection interval: {COLLECTION_INTERVAL}s ({COLLECTION_INTERVAL / 60}min)")
    print(f"RabbitMQ: {RABBITMQ_HOST}:{RABBITMQ_PORT}")
    print("=" * 60)
    
    connection = None
    channel = None
    
    try:
        connection, channel = connect_rabbitmq()
        
        while True:
            print(f"\n[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}]")
            
            weather_data = collect_weather_data()
            
            if weather_data:
                success, connection, channel = send_to_queue(connection, channel, weather_data)
                if success:
                    print("Collection cycle completed successfully")
                else:
                    print("Warning: Failed to send data to queue")
                    try:
                        connection, channel = connect_rabbitmq()
                    except:
                        print("Failed to reconnect, will retry in next cycle")
            else:
                print("Warning: Failed to collect weather data")
            
            print(f"Waiting {COLLECTION_INTERVAL}s until next collection...")
            time.sleep(COLLECTION_INTERVAL)
            
    except KeyboardInterrupt:
        print("\nCollector interrupted by user")
    except Exception as e:
        print(f"Fatal error: {e}")
    finally:
        if connection and not connection.is_closed:
            connection.close()
            print("RabbitMQ connection closed")


if __name__ == '__main__':
    main()
