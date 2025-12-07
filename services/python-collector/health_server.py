"""Health check HTTP server for Python Collector."""
import json
import threading
import time
from datetime import UTC, datetime, timedelta
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Optional

from logger import get_logger

logger = get_logger(__name__)

# Global state to track service health
service_state = {
    "status": "starting",
    "last_collection": None,
    "last_collection_time": None,
    "errors_count": 0,
    "start_time": datetime.now(UTC),
}


class HealthHandler(BaseHTTPRequestHandler):
    """HTTP request handler for health checks."""

    def do_GET(self):
        """Handle GET requests."""
        if self.path == "/health":
            self.handle_health()
        elif self.path == "/health/ready":
            self.handle_ready()
        elif self.path == "/health/live":
            self.handle_live()
        else:
            self.send_response(404)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"error": "Not found"}')

    def handle_health(self):
        """Handle health check requests."""
        global service_state

        # Check if service is healthy
        is_healthy = self.check_health()

        if is_healthy:
            status_code = 200
            response = {
                "status": "healthy",
                "service": "python-collector",
                "timestamp": datetime.now(UTC).isoformat(),
                "uptime_seconds": (datetime.now(UTC) - service_state["start_time"]).total_seconds(),
                "last_collection": service_state["last_collection_time"],
                "errors_count": service_state["errors_count"],
            }
        else:
            status_code = 503
            response = {
                "status": "unhealthy",
                "service": "python-collector",
                "timestamp": datetime.now(UTC).isoformat(),
                "reason": self.get_unhealthy_reason(),
                "errors_count": service_state["errors_count"],
            }

        # Send response
        self.send_response(status_code)
        self.send_header("Content-type", "application/json")
        self.end_headers()
        
        # Serialize datetime objects to ISO format strings
        def json_serializer(obj):
            if isinstance(obj, datetime):
                return obj.isoformat()
            raise TypeError(f"Type {type(obj)} not serializable")
        
        self.wfile.write(json.dumps(response, default=json_serializer).encode())

    def check_health(self) -> bool:
        """Check if service is healthy."""
        global service_state

        # Service must be running (not starting)
        if service_state["status"] == "starting":
            return False

        # Check if last collection was too long ago (more than 2x collect_interval)
        if service_state["last_collection_time"]:
            time_since_last_collection = (
                datetime.now(UTC) - service_state["last_collection_time"]
            ).total_seconds()
            # Consider unhealthy if no collection for more than 2 hours (7200 seconds)
            if time_since_last_collection > 7200:
                return False

        # Check error count (too many consecutive errors)
        if service_state["errors_count"] > 10:
            return False

        return True

    def get_unhealthy_reason(self) -> str:
        """Get reason for unhealthy status."""
        global service_state

        if service_state["status"] == "starting":
            return "Service is still starting"

        if service_state["last_collection_time"]:
            time_since_last_collection = (
                datetime.now(UTC) - service_state["last_collection_time"]
            ).total_seconds()
            if time_since_last_collection > 7200:
                return f"No data collected for {time_since_last_collection:.0f} seconds"

        if service_state["errors_count"] > 10:
            return f"Too many errors: {service_state['errors_count']}"

        return "Unknown reason"

    def handle_ready(self):
        """Handle readiness check - ready to receive traffic."""
        global service_state

        # Check if service is ready (all dependencies available)
        is_ready = self.check_health()  # Use same logic as health check

        if is_ready:
            status_code = 200
            response = {
                "status": "ready",
                "service": "python-collector",
                "timestamp": datetime.now(UTC).isoformat(),
            }
        else:
            status_code = 503
            response = {
                "status": "not_ready",
                "service": "python-collector",
                "timestamp": datetime.now(UTC).isoformat(),
                "reason": self.get_unhealthy_reason(),
            }

        # Send response
        self.send_response(status_code)
        self.send_header("Content-type", "application/json")
        self.end_headers()
        
        # Serialize datetime objects to ISO format strings
        def json_serializer(obj):
            if isinstance(obj, datetime):
                return obj.isoformat()
            raise TypeError(f"Type {type(obj)} not serializable")
        
        self.wfile.write(json.dumps(response, default=json_serializer).encode())

    def handle_live(self):
        """Handle liveness check - service is alive."""
        # Liveness check - just verify the process is running
        # Always return 200 if the server is responding
        response = {
            "status": "alive",
            "service": "python-collector",
            "timestamp": datetime.utcnow().isoformat(),
            "uptime_seconds": (datetime.utcnow() - service_state["start_time"]).total_seconds(),
        }

        self.send_response(200)
        self.send_header("Content-type", "application/json")
        self.end_headers()
        self.wfile.write(str(response).replace("'", '"').encode())

    def log_message(self, format, *args):
        """Override to use structured logging."""
        logger.debug("HTTP request", method=self.command, path=self.path, client=self.client_address[0])


def update_health_state(
    status: Optional[str] = None,
    last_collection: Optional[bool] = None,
    error: Optional[bool] = None,
):
    """Update global health state."""
    global service_state

    if status:
        service_state["status"] = status

    if last_collection:
        service_state["last_collection"] = True
        service_state["last_collection_time"] = datetime.now(UTC)
        service_state["errors_count"] = 0  # Reset error count on success

    if error:
        service_state["errors_count"] = service_state.get("errors_count", 0) + 1


def start_health_server(port: int = 8000, host: str = "0.0.0.0"):
    """Start health check HTTP server in a separate thread."""
    server = HTTPServer((host, port), HealthHandler)

    def run_server():
        logger.info("Starting health check server", host=host, port=port)
        try:
            server.serve_forever()
        except Exception as e:
            logger.error("Health server error", error=str(e), exc_info=True)
        finally:
            server.shutdown()
            logger.info("Health check server stopped")

    thread = threading.Thread(target=run_server, daemon=True)
    thread.start()
    logger.info("Health check server started", host=host, port=port)

    return server

