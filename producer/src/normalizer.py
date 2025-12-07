from datetime import datetime, timezone
from src.models import WeatherReading

def normalize(raw: dict) -> WeatherReading:
    """
    Normalize Open-Meteo (or similar) response into WeatherReading.
    Uses `current_weather.time` from the provider when available (ISO format).
    Falls back to now() UTC if not present.
    """
    current = raw.get("current_weather", {}) or {}
    hourly = raw.get("hourly", {}) or {}

    hum_list = hourly.get("relativehumidity_2m") or []
    precip_list = hourly.get("precipitation_probability") or []
    humidity = hum_list[0] if len(hum_list) > 0 else None
    precip = precip_list[0] if len(precip_list) > 0 else None

    ts = None
    provider_time = None
    if isinstance(current, dict):
        provider_time = current.get("time")
    if provider_time:
        try:
            ts = datetime.fromisoformat(provider_time)
            if ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)
            else:
                ts = ts.astimezone(timezone.utc)
        except Exception:
            ts = None

    if ts is None:
        ts = datetime.now(timezone.utc)

    lat = float(raw.get("latitude", 0) or 0)
    lon = float(raw.get("longitude", 0) or 0)
    temp = current.get("temperature")
    wind = current.get("windspeed")

    return WeatherReading(
        provider="open-meteo",
        latitude=lat,
        longitude=lon,
        timestamp=ts,
        temperature_c=temp,
        humidity_pct=humidity,
        wind_speed_m_s=wind,
        precip_probability_pct=precip,
        raw=raw
    )
