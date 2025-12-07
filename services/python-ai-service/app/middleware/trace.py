"""Trace ID middleware for FastAPI."""
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
import structlog
import uuid

logger = structlog.get_logger()


class TraceMiddleware(BaseHTTPMiddleware):
    """Middleware to extract and propagate trace_id."""
    
    async def dispatch(self, request: Request, call_next):
        # Extract trace_id from headers
        trace_id = (
            request.headers.get("X-Trace-Id") or
            request.headers.get("X-Request-Id") or
            str(uuid.uuid4())
        )
        
        # Bind trace_id to request state for use in route handlers
        request.state.trace_id = trace_id
        
        # Bind trace_id to logger for this request
        logger_with_trace = logger.bind(trace_id=trace_id)
        
        # Replace request logger with trace-enabled logger
        request.state.logger = logger_with_trace
        
        # Add trace_id to response headers
        response = await call_next(request)
        response.headers["X-Trace-Id"] = trace_id
        
        return response




