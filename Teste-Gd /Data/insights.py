from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

def gerar_insight_local(dados: Dict[str, Any]) -> str:
    try:
        temp = dados.get("temperature", 0)
        hum = dados.get("humidity", 0)
        wind = dados.get("wind_speed", 0)
        rain_prob = dados.get("precipitation_probability", 0)

        if temp is None or hum is None or wind is None or rain_prob is None:
            return "Dados climáticos incompletos."

        if temp > 30:
            return f"Temperatura alta ({temp}°C), Hidrate-se."
        elif temp < 15:
            return f"Temperatura baixa ({temp}°C), Use agasalho."
        elif rain_prob > 70:
            return f"Alta chance de chuva ({rain_prob}%), leve guarda-chuva."
        elif wind > 10:
            return f"Vento forte ({wind} km/h), cuidado com os ventos."
        elif hum > 80:
            return f"Umidade alta ({hum}%), sensação de abafado."
        else:
            return f"Clima agradável: {temp}°C, {hum}% umidade, {rain_prob}% chuva."

    except Exception as e:
        logger.error(f"Erro ao gerar insight local: {e}")
        return "Erro ao gerar insight."