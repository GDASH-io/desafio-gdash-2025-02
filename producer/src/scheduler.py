from apscheduler.schedulers.asyncio import AsyncIOScheduler
from src.collector import collect
from src.normalizer import normalize
from src.mapper import to_worker_payload
from src.rabbitmq_producer import RabbitProducer
from src.insights import generate_structured_insight
from src.config import settings
from src.logger import get_logger

LAST_READINGS = []
producer = RabbitProducer()
scheduler = AsyncIOScheduler()
logger = get_logger(__name__)

async def job_collect_and_send():
    logger.info("Starting collect-and-send job.")

    # 1. Collect
    try:
        logger.debug("Collecting data from external API...")
        raw = await collect()
        logger.info("Data collected successfully.")
    except Exception:
        logger.exception("Error collecting data from API.")
        return

    # 2. Normalize
    try:
        logger.debug("Normalizing collected data...")
        reading = normalize(raw)
        logger.info("Normalization complete.")
    except Exception:
        logger.exception("Error normalizing data.")
        return

    # store recent history
    try:
        LAST_READINGS.append(reading.dict())
        if len(LAST_READINGS) > 100:
            LAST_READINGS.pop(0)
        logger.debug(f"History updated. Total readings: {len(LAST_READINGS)}")
    except Exception:
        logger.exception("Error updating LAST_READINGS.")

    # 3. INSIGHTS (now structured)
    try:
        logger.debug("Generating structured insight (core + ai)...")
        # Old (legacy) usage returned a text summary:
        # insight_text = generate_insight(LAST_READINGS[-6:])
        # logger.info(f"Insight generated: {insight_text}")

        # NEW: generate_structured_insight returns an envelope dict
        insight_obj = generate_structured_insight(LAST_READINGS[-6:])
        if insight_obj:
            # quick debug info
            core = insight_obj.get("core") if isinstance(insight_obj, dict) else None
            ai = insight_obj.get("ai") if isinstance(insight_obj, dict) else None
            logger.info("Structured insight generated.",
                        extra={"has_core": bool(core), "has_ai": bool(ai)})
        else:
            logger.info("No insight produced this run.")
    except Exception:
        logger.exception("Error generating structured insight.")
        insight_obj = None

    # 4. Map to payload
    try:
        logger.debug("Converting reading + insight to worker payload...")
        payload = to_worker_payload(reading, insight_obj=insight_obj)
        logger.info("Payload prepared successfully.")
    except Exception:
        logger.exception("Error building payload for worker.")
        return

    # 5. Publish
    try:
        logger.debug("Publishing message to RabbitMQ...")
        await producer.publish(payload)
        logger.info("Message published successfully to RabbitMQ.")
    except Exception:
        logger.exception("Error publishing message to RabbitMQ.")

async def start_scheduler():
    logger.info("Starting scheduler and connecting to RabbitMQ...")
    try:
        await producer.connect()
        logger.info("Connected to RabbitMQ successfully.")
    except Exception:
        logger.critical("Failed to connect to RabbitMQ. Scheduler will not start.")
        return

    scheduler.add_job(
        job_collect_and_send,
        "interval",
        minutes=settings.PRODUCER_INTERVAL_MINUTES
    )

    scheduler.start()
    logger.info(f"Scheduler started. Interval: {settings.PRODUCER_INTERVAL_MINUTES} minutes.")


async def job_collect_and_send_custom(lat: float, lon: float):
    logger.info(f"Manual job: lat={lat}, lon={lon}")

    # 1. Collect
    raw = {}
    try:
        from src.collector import collect
        raw = await collect(lat=lat, lon=lon)  # <--- PRECISA ajustar o collector
    except Exception:
        logger.exception("Error collecting data (manual run).")
        return {"error": "collect_failed"}

    # 2. Normalize
    try:
        from src.normalizer import normalize
        reading = normalize(raw)
    except Exception:
        logger.exception("Error normalizing data (manual run).")
        return {"error": "normalize_failed"}

    LAST_READINGS.append(reading.dict())
    if len(LAST_READINGS) > 100:
        LAST_READINGS.pop(0)

    # 3. Insights
    try:
        from src.insights import generate_structured_insight
        insight_obj = generate_structured_insight(LAST_READINGS[-6:])
    except Exception:
        logger.exception("Error generating insight.")
        insight_obj = None

    # 4. Payload
    try:
        from src.mapper import to_worker_payload
        payload = to_worker_payload(reading, insight_obj)
    except Exception:
        logger.exception("Error building payload.")
        return {"error": "payload_failed"}

    # 5. Publish
    try:
        await producer.publish(payload)
    except Exception:
        logger.exception("Error publishing payload.")
        return {"error": "publish_failed"}

    return {
        "status": "ok",
        "published": True,
        "lat": lat,
        "lon": lon,
        "payload": payload,
    }

import httpx

async def resolve_city_to_coords(city: str):
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": city,
        "format": "json",
        "limit": 1,
    }

    async with httpx.AsyncClient() as client:
        r = await client.get(url, params=params)
        if r.status_code != 200:
            return None

        data = r.json()
        if not data:
            return None

        return {
            "lat": float(data[0]["lat"]),
            "lon": float(data[0]["lon"]),
        }