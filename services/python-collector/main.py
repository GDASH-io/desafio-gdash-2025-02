"""Main entry point for Python Weather Collector."""
import signal
import sys
import time
from datetime import UTC, datetime

from config import settings
from health_server import start_health_server, update_health_state
from logger import configure_logging, get_logger
from rabbitmq_client import RabbitMQClient
from weather_client import WeatherClient

# Configure logging
configure_logging(
    log_level=settings.log_level,
    log_format=settings.log_format,
    log_file=settings.log_file,
    max_bytes=settings.log_max_bytes,
    backup_count=settings.log_backup_count,
)
logger = get_logger(__name__)

# Global variables for graceful shutdown
running = True
rabbitmq_client: RabbitMQClient | None = None
weather_client: WeatherClient | None = None
health_server = None


def signal_handler(signum, frame):
    """Handle shutdown signals."""
    global running
    logger.info("Shutdown signal received", signal=signum)
    running = False


def collect_and_publish():
    """Collect weather data and publish to RabbitMQ."""
    global rabbitmq_client, weather_client

    try:
        # Fetch current weather
        logger.info(
            "Starting weather data collection",
            latitude=settings.latitude,
            longitude=settings.longitude,
        )

        weather_data = weather_client.get_current_weather(
            latitude=settings.latitude,
            longitude=settings.longitude,
            timezone=settings.timezone,
        )

        # Convert to dictionary
        message = weather_data.to_dict()

        # Add metadata
        message["collected_at"] = datetime.now(UTC).isoformat()
        message["source"] = "python-collector"
        message["api_provider"] = "open-meteo"

        # Generate trace_id for this collection
        import uuid
        trace_id = str(uuid.uuid4())
        
        # Bind trace_id to logger for this operation
        logger_with_trace = logger.bind(trace_id=trace_id)
        
        # Publish to RabbitMQ with trace_id
        success = rabbitmq_client.publish(message, trace_id=trace_id)

        if success:
            # Update health state on successful collection
            update_health_state(last_collection=True)
        else:
            # Update health state on failure
            update_health_state(error=True)
            logger_with_trace.error("Failed to publish weather data")

        return success

    except Exception as e:
        # Update health state on error
        update_health_state(error=True)
        logger.error(
            "Error in collect_and_publish",
            error=str(e),
            exc_info=True,
        )
        return False


def main():
    """Main function."""
    global running, rabbitmq_client, weather_client, health_server

    logger.info("Starting Python Weather Collector")

    # Setup signal handlers
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    # Start health check server
    try:
        health_server = start_health_server(port=8000, host="0.0.0.0")
        update_health_state(status="starting")
    except Exception as e:
        logger.warning("Failed to start health server", error=str(e))

    # Initialize clients
    try:
        rabbitmq_client = RabbitMQClient()
        rabbitmq_client.connect()

        weather_client = WeatherClient()

        # Update health state to running
        update_health_state(status="running")

        logger.info(
            "Services initialized successfully",
            collect_interval=settings.collect_interval,
        )

    except Exception as e:
        update_health_state(status="error")
        logger.error("Failed to initialize services", error=str(e), exc_info=True)
        sys.exit(1)

    # Main loop
    logger.info("Starting collection loop")
    last_collection_time = 0

    try:
        while running:
            current_time = time.time()

            # Check if it's time to collect
            if current_time - last_collection_time >= settings.collect_interval:
                collect_and_publish()
                last_collection_time = current_time

            # Sleep for a short interval
            time.sleep(10)  # Check every 10 seconds

    except KeyboardInterrupt:
        logger.info("Keyboard interrupt received")
    except Exception as e:
        update_health_state(status="error")
        logger.error("Unexpected error in main loop", error=str(e), exc_info=True)
    finally:
        # Cleanup
        update_health_state(status="stopping")
        logger.info("Shutting down...")
        if rabbitmq_client:
            rabbitmq_client.disconnect()
        if health_server:
            health_server.shutdown()
        logger.info("Shutdown complete")


if __name__ == "__main__":
    main()


