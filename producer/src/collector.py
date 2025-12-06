import httpx
import time
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)

async def collect(lat=None, lon=None):
    """Coleta dados via Open-Meteo (permite override manual)."""

    params = {
        "latitude": lat or settings.LOCATION_LAT,
        "longitude": lon or settings.LOCATION_LON,
        "current_weather": True,
        "hourly": "temperature_2m,relativehumidity_2m,precipitation_probability,windspeed_10m",
    }

    logger.info(
        "Iniciando coleta de dados meteorológicos",
        extra={
            "url": settings.OPENMETEO_URL,
            "params": params,
            "service": "collector"
        }
    )

    start_time = time.perf_counter()

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(settings.OPENMETEO_URL, params=params)
            response.raise_for_status()

            duration = round(time.perf_counter() - start_time, 3)

            logger.info(
                "Dados recebidos com sucesso",
                extra={
                    "status_code": response.status_code,
                    "latency_seconds": duration,
                    "service": "collector"
                }
            )

            return response.json()

    except httpx.HTTPStatusError as e:
        duration = round(time.perf_counter() - start_time, 3)
        logger.error(
            "Erro HTTP ao coletar dados",
            extra={
                "status_code": e.response.status_code,
                "response_text": e.response.text[:500],
                "latency_seconds": duration,
                "service": "collector"
            }
        )

    except httpx.RequestError as e:
        duration = round(time.perf_counter() - start_time, 3)
        logger.error(
            "Falha de conexão com API de clima",
            extra={
                "error": str(e),
                "latency_seconds": duration,
                "service": "collector"
            }
        )

    except Exception as e:
        duration = round(time.perf_counter() - start_time, 3)
        logger.exception(
            "Erro inesperado ao coletar dados",
            extra={
                "error": str(e),
                "latency_seconds": duration,
                "service": "collector"
            }
        )

    return {}
