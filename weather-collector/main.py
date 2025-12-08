import time
from services.open_meteo_service import OpenMeteoService
from utils.producer import send_to_queue

def run_scheduler(interval_seconds=3600):    
    
    weather_service = OpenMeteoService()
    print(f"Starting collection every {interval_seconds} seconds...")

    while True:
        try:
        
            weather = weather_service.get_current(-24.9573, -53.4590)
            data = weather.to_dict()

            print("Data collection:", data)

            send_to_queue(data)
            print("Data sent to RabbitMQ!\n")

        except Exception as e:
            print(f"Cycle error: {e}")

        time.sleep(interval_seconds)


if __name__ == "__main__":
    try:
        run_scheduler(3600) # 1 hour interval
    except KeyboardInterrupt:
        print("\n[!] Stopped")