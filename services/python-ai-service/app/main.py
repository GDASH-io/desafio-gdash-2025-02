"""
FastAPI main application for AI Service
"""
import logging
import logging.handlers
import os
from datetime import datetime
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import structlog

from app.config import settings
from app.routers import insights
from app.middleware.trace import TraceMiddleware

# Configure structured logging with rotating file handler
root_logger = logging.getLogger()
root_logger.setLevel(getattr(logging, settings.log_level.upper()))

# Remove existing handlers
root_logger.handlers.clear()

# Create formatter
formatter = logging.Formatter("%(message)s")

# Console handler (stdout)
console_handler = logging.StreamHandler()
console_handler.setLevel(getattr(logging, settings.log_level.upper()))
console_handler.setFormatter(formatter)
root_logger.addHandler(console_handler)

# Rotating file handler (if log_file is specified)
if settings.log_file:
    # Ensure log directory exists
    log_dir = os.path.dirname(settings.log_file)
    if log_dir and not os.path.exists(log_dir):
        os.makedirs(log_dir, exist_ok=True)

    file_handler = logging.handlers.RotatingFileHandler(
        settings.log_file,
        maxBytes=settings.log_max_bytes,
        backupCount=settings.log_backup_count,
        encoding="utf-8",
    )
    file_handler.setLevel(getattr(logging, settings.log_level.upper()))
    file_handler.setFormatter(formatter)
    root_logger.addHandler(file_handler)

# Configure structlog
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    wrapper_class=structlog.stdlib.BoundLogger,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger().bind(service="python-ai-service")

# Initialize FastAPI app
app = FastAPI(
    title="GDASH AI Service",
    description="AI Service for weather data analysis and insights generation",
    version="1.0.0",
)

# Trace ID middleware (must be before CORS to capture trace_id)
app.add_middleware(TraceMiddleware)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    logger.info("Starting AI Service", version="1.0.0")


@app.get("/health")
async def health_check():
    """Health check endpoint - General status"""
    try:
        from app.routers.insights import data_service
        is_connected = await data_service.test_connection()
        return {
            "status": "healthy" if is_connected else "degraded",
            "service": "python-ai-service",
            "version": "1.0.0",
            "mongodb": "connected" if is_connected else "disconnected",
        }
    except Exception as e:
        logger.error("Health check failed", error=str(e))
        return {
            "status": "unhealthy",
            "service": "python-ai-service",
            "error": str(e),
        }


@app.get("/health/ready")
async def health_ready():
    """Readiness check - Ready to receive traffic"""
    try:
        from app.routers.insights import data_service
        is_connected = await data_service.test_connection()
        
        if is_connected:
            return {
                "status": "ready",
                "service": "python-ai-service",
                "timestamp": datetime.utcnow().isoformat(),
            }
        else:
            return JSONResponse(
                status_code=503,
                content={
                    "status": "not_ready",
                    "service": "python-ai-service",
                    "reason": "MongoDB not connected",
                }
            )
    except Exception as e:
        logger.error("Readiness check failed", error=str(e))
        return JSONResponse(
            status_code=503,
            content={
                "status": "not_ready",
                "service": "python-ai-service",
                "error": str(e),
            }
        )


@app.get("/health/live")
async def health_live():
    """Liveness check - Service is alive"""
    return {
        "status": "alive",
        "service": "python-ai-service",
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error("Unhandled exception", error=str(exc), path=request.url.path)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc)},
    )


# Include routers
app.include_router(insights.router, prefix="/api", tags=["insights"])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

