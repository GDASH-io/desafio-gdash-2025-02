"""
Insights router
"""
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import List, Dict, Optional
import structlog

from app.services.data_service import DataService
from app.services.ml_service import MLService

logger = structlog.get_logger()
router = APIRouter()

# Initialize services
data_service = DataService()
ml_service = MLService(data_service)


class InsightResponse(BaseModel):
    """Response model for insights"""
    timestamp: str
    insights: List[Dict]
    predictions: Optional[Dict] = None
    summary: str
    data_points: int
    pattern_count: int


class InsightRequest(BaseModel):
    """Request model for insights"""
    hours: Optional[int] = 24
    limit: Optional[int] = 50
    force_refresh: Optional[bool] = False


@router.post("/insights/generate", response_model=InsightResponse)
async def generate_insights(request_body: InsightRequest = None, request: Request = None):
    """
    Generate AI-powered insights from weather data
    
    - **hours**: Number of hours to analyze (default: 24)
    - **limit**: Maximum number of data points to analyze (default: 50)
    - **force_refresh**: Force refresh, bypassing cache (default: False)
    
    Results are cached for 30 minutes. Use force_refresh=true to bypass cache.
    """
    try:
        if request_body is None:
            request_body = InsightRequest()

        # Get trace_id from request state (set by TraceMiddleware)
        trace_id = getattr(request.state, "trace_id", None) if request else None
        logger_with_trace = logger.bind(trace_id=trace_id) if trace_id else logger

        logger_with_trace.info("Generating insights", hours=request_body.hours, limit=request_body.limit, force_refresh=request_body.force_refresh)

        # Generate insights (with or without cache)
        result = await ml_service.generate_insights(force_refresh=request_body.force_refresh)

        logger_with_trace.info("Insights generated successfully", insight_count=len(result.get("insights", [])), from_cache=result.get("from_cache", False))

        # Remove internal cache flag from response
        result.pop("from_cache", None)
        return result
    except Exception as e:
        logger.error("Failed to generate insights", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to generate insights: {str(e)}")


@router.get("/insights", response_model=InsightResponse)
async def get_insights(force_refresh: bool = False, request: Request = None):
    """
    Get current AI-powered insights from weather data
    
    This endpoint analyzes recent weather data and generates insights,
    warnings, and predictions.
    
    Results are cached for 30 minutes. Use force_refresh=true to bypass cache.
    
    - **force_refresh**: Force refresh, bypassing cache (default: False)
    """
    try:
        # Get trace_id from request state (set by TraceMiddleware)
        trace_id = getattr(request.state, "trace_id", None) if request else None
        logger_with_trace = logger.bind(trace_id=trace_id) if trace_id else logger

        logger_with_trace.info("Getting insights", force_refresh=force_refresh)

        # Generate insights (with or without cache)
        result = await ml_service.generate_insights(force_refresh=force_refresh)

        logger_with_trace.info("Insights retrieved successfully", insight_count=len(result.get("insights", [])), from_cache=result.get("from_cache", False))

        # Remove internal cache flag from response
        result.pop("from_cache", None)
        return result
    except Exception as e:
        logger.error("Failed to get insights", error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get insights: {str(e)}")


@router.get("/insights/health")
async def insights_health():
    """Health check for insights service"""
    try:
        is_connected = await data_service.test_connection()
        return {
            "status": "healthy" if is_connected else "degraded",
            "service": "insights",
            "mongodb": "connected" if is_connected else "disconnected",
        }
    except Exception as e:
        logger.error("Insights health check failed", error=str(e))
        return {
            "status": "unhealthy",
            "service": "insights",
            "error": str(e),
        }

