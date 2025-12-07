import requests
from typing import Optional, Dict, Any
from config import settings
import logging

logger = logging.getLogger(__name__)

def buscar_dados_clima() -> Optional[Dict[str, Any]]:
    
    try:
        response = requests.get(settings.OPEN_METEO_URL)
        response.raise_for_status()  
        return response.json()
    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao buscar dados climáticos: {e}")
        return None

def extrair_informacoes_clima(dados: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    
    if not dados:
        return None

    current = dados.get("current", {})
    hourly = dados.get("hourly", {})
    
    hourly_index = 0
    
    return {
        "timestamp": current.get("time"),
        "temperature": current.get("temperature_2m"),
        "humidity": hourly.get("relative_humidity_2m", [None])[hourly_index] if hourly.get("relative_humidity_2m") else None,
        "wind_speed": hourly.get("wind_speed_10m", [None])[hourly_index] if hourly.get("wind_speed_10m") else None,
        "rain": current.get("rain"),
        "apparent_temperature": hourly.get("apparent_temperature", [None])[hourly_index] if hourly.get("apparent_temperature") else None,
        "insight": None 
    }