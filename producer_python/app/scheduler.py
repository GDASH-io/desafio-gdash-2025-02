import schedule
import time
from .weather_service import WeatherService
from .rabbitmq_client import RabbitMQClient

class Scheduler:
    def start_scheduler(self,interval_minutes):
        weather = WeatherService()
        rabbit = RabbitMQClient()

        def job():
            try:
                data = weather.fetch_weather()
                rabbit.publish(data)
                print(f"Dados enviados")
            except Exception as e:
                print(f"Falha ao buscar/enviar dados: {e}")

        schedule.every(interval_minutes).minutes.do(job)

        while True:
            schedule.run_pending()
            time.sleep(1)
