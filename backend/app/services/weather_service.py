def get_weather():
    try:
        return real_weather_fetch()
    except Exception:
        return {
            "temperature": "--",
            "humidity": "--",
            "wind": "--",
            "condition": "Indisponível",
            "updated_at": "--"
        }
