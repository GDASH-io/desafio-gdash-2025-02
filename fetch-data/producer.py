import schedule
import time
from publish_weather_data import publish_weather_data

def main():
  print(">>> Script started")

  publish_weather_data()

  schedule.every(60).minutes.do(publish_weather_data)

  print("Scheduler started. Running every 60 minutes.")

  while True:
    schedule.run_pending()
    time.sleep(1)

if __name__ == "__main__":
  main()