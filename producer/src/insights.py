from typing import List, Dict, Any
from datetime import datetime, timezone
from src.config import settings
from src.logger import get_logger

log = get_logger("insights")

def _generate_weather_sentence(last: Dict[str, Any], trend: str) -> str:
    log.info("[INSIGHT] Gerando frase rule-based natural")

    temp = last.get("temperature_c")
    hum = last.get("humidity_pct")
    precip = last.get("precip_probability_pct") or 0
    wind = last.get("wind_speed_m_s")

    if temp is None:
        temp_desc = "temperatura estável"
    elif temp < 13:
        temp_desc = "temperatura baixa"
    elif temp < 20:
        temp_desc = "temperatura amena"
    elif temp < 28:
        temp_desc = "temperatura moderada"
    else:
        temp_desc = "temperatura elevada e sensação de abafamento"

    if hum is None:
        hum_desc = ""
    elif hum < 40:
        hum_desc = "tempo seco"
    elif hum < 70:
        hum_desc = "umidade moderada"
    else:
        hum_desc = "alta umidade"

    if precip >= 80:
        precip_desc = "chuva forte"
    elif precip >= 50:
        precip_desc = "chuva moderada"
    elif precip >= 20:
        precip_desc = "possibilidade de chuva leve"
    else:
        precip_desc = "céu claro" if hum < 70 else "céu parcialmente nublado"

    if wind is None:
        wind_desc = ""
    elif wind < 3:
        wind_desc = "ventos fracos"
    elif wind < 8:
        wind_desc = "ventos moderados"
    else:
        wind_desc = "ventos fortes"

    if trend == "rising":
        trend_desc = "tendência de aumento na temperatura"
    elif trend == "falling":
        trend_desc = "tendência de queda na temperatura"
    else:
        trend_desc = "tendência de estabilidade"

    parts = [precip_desc, hum_desc, temp_desc, wind_desc, trend_desc]
    parts = [p for p in parts if p]

    sentence = ", ".join(parts).strip()
    sentence = sentence[0].upper() + sentence[1:] + "."
    return sentence

def _rule_based_structured(readings: List[Dict[str, Any]]) -> Dict[str, Any]:
    log.warning("[INSIGHT] IA desativada ou falhou — usando fallback rule-based")

    temps = [r.get("temperature_c") for r in readings if r.get("temperature_c") is not None]
    avg_temp = round(sum(temps) / len(temps), 1) if temps else None

    last = readings[-1] if readings else {}
    precip = last.get("precip_probability_pct") or 0

    if len(temps) >= 2:
        if temps[-1] - temps[0] > 0.3:
            trend = "rising"
        elif temps[0] - temps[-1] > 0.3:
            trend = "falling"
        else:
            trend = "stable"
    else:
        trend = "stable"

    alert = "rain_high_chance" if precip >= 60 else "no_rain_alert"

    summary_text = _generate_weather_sentence(last, trend)

    summary_text_ia = summary_text

    core = {
        "temp_avg": avg_temp,
        "alert": alert,
        "trend": trend,
        "raw_model_output": summary_text_ia,
    }

    ai = {
        "summary_text": summary_text,
        "summary_text_ia": summary_text_ia,
        "rain_alert": precip >= 60,
        "trend": trend,
        "confidence": 0.55,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "details": {
            "max_temp": max(temps) if temps else None,
            "min_temp": min(temps) if temps else None
        }
    }

    return {"core": core, "ai": ai}


def _build_human_context(last: Dict[str, Any], trend: str) -> str:
    log.info("[INSIGHT] Construindo contexto textual para IA")

    temp = last.get("temperature_c")
    hum = last.get("humidity_pct")
    precip = last.get("precip_probability_pct") or 0
    wind = last.get("wind_speed_m_s")

    if temp is None:
        temp_desc = "Temperature: stable"
    elif temp < 13:
        temp_desc = "Temperature: low (cold)"
    elif temp < 20:
        temp_desc = "Temperature: mild (cool)"
    elif temp < 28:
        temp_desc = "Temperature: moderate"
    else:
        temp_desc = "Temperature: high (stuffy/sweltering)"

    if hum is None:
        hum_desc = "Humidity: unknown"
    elif hum < 40:
        hum_desc = "Humidity: dry"
    elif hum < 70:
        hum_desc = "Humidity: moderate"
    else:
        hum_desc = "Humidity: high"

    if precip >= 80:
        precip_desc = "Rain: strong chance of heavy rain"
    elif precip >= 50:
        precip_desc = "Rain: moderate chance of rain"
    elif precip >= 20:
        precip_desc = "Rain: slight chance of light rain"
    else:
        precip_desc = "Rain: clear or partly cloudy sky"

    if wind is None:
        wind_desc = "Wind: unknown"
    elif wind < 3:
        wind_desc = "Wind: light"
    elif wind < 8:
        wind_desc = "Wind: moderate"
    else:
        wind_desc = "Wind: strong"

    if trend == "rising":
        trend_desc = "Trend: rising temperature"
    elif trend == "falling":
        trend_desc = "Trend: falling temperature"
    else:
        trend_desc = "Trend: stable temperature"

    return (
        f"{temp_desc}\n"
        f"{hum_desc}\n"
        f"{precip_desc}\n"
        f"{wind_desc}\n"
        f"{trend_desc}\n"
    )


def generate_structured_insight(readings: List[Dict[str, Any]]) -> Dict[str, Any]:
    log.info("[INSIGHT] Iniciando geração do insight estruturado")

    if not readings:
        log.error("[INSIGHT] Nenhuma leitura recebida — abortando")
        return {"core": None, "ai": None}

    last = readings[-1]
    log.debug(f"[INSIGHT] Última leitura: {last}")

    temps = [r.get("temperature_c") for r in readings if r.get("temperature_c") is not None]
    avg_temp = round(sum(temps) / len(temps), 1) if temps else None
    min_temp = min(temps) if temps else None
    max_temp = max(temps) if temps else None
    precip = last.get("precip_probability_pct") or 0

    if len(temps) >= 2:
        if temps[-1] - temps[0] > 0.3:
            trend = "rising"
        elif temps[0] - temps[-1] > 0.3:
            trend = "falling"
        else:
            trend = "stable"
    else:
        trend = "stable"

    log.info(f"[INSIGHT] Trend calculado: {trend}")

    summary_text = _generate_weather_sentence(last, trend)

    if not settings.INSIGHT_ENABLED:
        log.warning("[INSIGHT] IA está desativada. Usando fallback.")
        return _rule_based_structured(readings)

    try:
        from transformers import pipeline
        log.info(f"[INSIGHT] Carregando pipeline T5: {settings.INSIGHT_MODEL_NAME}")

    except Exception as e:
        log.exception("[INSIGHT] Erro ao carregar transformers/pipeline")
        return _rule_based_structured(readings)

    try:
        context = _build_human_context(last, trend)

        prompt = (
            "Write a short weather news paragraph based on the data below.\n"
            "Style: newspaper weather report, 3–6 sentences, cohesive and human.\n"
            "Do NOT include any numbers, measurements, or explicit data values.\n"
            "Focus on atmosphere, conditions, mood, and expected changes.\n\n"
            "DATA:\n"
            f"{context}\n\n"
            "News:"
        )

        log.info("[INSIGHT] Executando geração de texto com Flan-T5")

        generator = pipeline(
            "text2text-generation",
            model=settings.INSIGHT_MODEL_NAME,
            max_new_tokens=120
        )

        out = generator(
            prompt,
            do_sample=True,
            temperature=0.7,
            top_p=0.95,
            repetition_penalty=1.1
        )

        raw_output = out[0]["generated_text"]
        log.debug(f"[INSIGHT] RAW output IA: {raw_output}")

        if "News:" in raw_output:
            summary_text_ia = raw_output.split("News:", 1)[-1].strip()
        else:
            summary_text_ia = raw_output.strip()

        summary_text_ia = summary_text_ia.replace("\n", " ").strip()

    except Exception as e:
        log.exception("[INSIGHT] Erro durante execução IA — fallback")
        summary_text_ia = summary_text

    alert = "rain_high_chance" if precip >= 60 else "no_rain_alert"

    core = {
        "temp_avg": avg_temp,
        "alert": alert,
        "trend": trend,
        "raw_model_output": summary_text_ia,
    }

    log.info(f"[INSIGHT] Insight final gerado: {summary_text_ia}")

    ai = {
        "summary_text": summary_text,
        "summary_text_ia": summary_text_ia,
        "rain_alert": precip >= 60,
        "trend": trend,
        "confidence": 0.91,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "details": {
            "max_temp": max_temp,
            "min_temp": min_temp
        }
    }

    log.info("[INSIGHT] Insight final gerado com sucesso")
    return {"core": core, "ai": ai}
