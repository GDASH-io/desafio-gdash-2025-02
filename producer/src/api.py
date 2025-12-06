from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
from src.scheduler import job_collect_and_send_custom
from src.logger import get_logger
from src.scheduler import start_scheduler, LAST_READINGS
from src.insights import generate_structured_insight

app = FastAPI()
logger = get_logger(__name__)

class ManualCollectDTO(BaseModel):
    lat: Optional[float] = None
    lon: Optional[float] = None
    city: Optional[str] = None

@app.on_event("startup")
async def startup_event():
    logger.info("API starting up... initializing scheduler.")
    try:
        await start_scheduler()
        logger.info("Scheduler started successfully.")
    except Exception:
        logger.exception("Failed to start scheduler.")
        raise

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("API shutting down... closing resources.")
    try:
        from src.scheduler import producer
        if producer:
            await producer.close()
            logger.info("RabbitMQ producer connection closed.")
        else:
            logger.warning("Shutdown: No producer instance found.")
    except Exception:
        logger.exception("Error while closing producer connection.")
        raise

@app.get("/health")
async def health():
    logger.debug("Health check requested.")
    return {"status": "ok"}

@app.get("/insight")
async def insight(n_points: int = 6):
    logger.info(f"Insight requested with n_points={n_points}")

    if n_points <= 0:
        logger.warning(f"Invalid n_points received: {n_points}")
        raise HTTPException(status_code=400, detail="n_points must be > 0")

    try:
        last = LAST_READINGS[-n_points:]
        if not last:
            logger.warning("Insight requested but no readings available.")
            raise HTTPException(status_code=404, detail="No readings yet")

        logger.debug(f"Generating structured insight from {len(last)} readings.")
        insight_obj = generate_structured_insight(last)

        logger.info("Structured insight generated successfully.")
        return {"insight": insight_obj, "points": len(last)}

    except HTTPException:
        raise
    except Exception:
        logger.exception("Unexpected error while generating insight.")
        raise HTTPException(status_code=500, detail="Internal insight error")

@app.post("/collect")
async def manual_collect(body: ManualCollectDTO):

    if body.city:
        coords = await resolve_city_to_coords(body.city)
        if not coords:
            raise HTTPException(400, "Cidade não encontrada")
        lat, lon = coords["lat"], coords["lon"]
    else:
        if body.lat is None or body.lon is None:
            raise HTTPException(400, "Forneça city ou lat/lon")
        lat, lon = body.lat, body.lon

    logger.info(f"Manual collect triggered lat={lat} lon={lon}")
    result = await job_collect_and_send_custom(lat, lon)

    return result