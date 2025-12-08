from __future__ import annotations

import logging
import signal
import sys
import time

from config import settings
from logging_config import configure_logging
from models import WeatherMessage
from openweather_client import OpenWeatherClient
from queue_producer import RabbitMQProducer, build_default_producer

logger = logging.getLogger(__name__)

class GracefulKiller:
    """Permite encerramento gracioso com SIGINT/SIGTERM."""

    def __init__(self) -> None:
        self.kill_now = False
        signal.signal(signal.SIGINT, self.exit_gracefully)
        signal.signal(signal.SIGTERM, self.exit_gracefully)

    def exit_gracefully(self, signum, frame) -> None:
        logger.info("Sinal recebido, encerrando serviço", extra={"signal": signum})
        self.kill_now = True


def run_loop(
    client: OpenWeatherClient,
    producer: RabbitMQProducer,
    interval_seconds: int,
) -> None:
    killer = GracefulKiller()

    logger.info(
        "Iniciando loop de coleta de clima",
        extra={"interval_seconds": interval_seconds, "service": settings.service_name},
    )

    while not killer.kill_now:
        start_time = time.time()
        try:
            logger.info("Coletando dados do OpenWeather...")
            raw = client.get_current_weather()
            msg = WeatherMessage.from_openweather(
                payload=raw,
                units=settings.openweather_units,
                lang=settings.openweather_lang,
            )
            producer.publish(msg.model_dump(mode="json"))
            logger.info(
                "Mensagem publicada com sucesso",
                extra={
                    "timestamp": msg.collected_at.isoformat(),
                    "city": msg.location.city,
                    "temp": msg.temperature.value,
                    "condition": msg.condition,
                },
            )
        except Exception as exc:
            logger.exception("Erro ao coletar ou publicar dados de clima", exc_info=exc)

        elapsed = time.time() - start_time
        sleep_time = max(1, interval_seconds - int(elapsed))
        logger.debug("Aguardando próximo ciclo", extra={"sleep_seconds": sleep_time})
        for _ in range(sleep_time):
            if killer.kill_now:
                break
            time.sleep(1)
            producer.pump_events()

    logger.info("Loop principal encerrado")


def main() -> None:
    configure_logging(settings.log_level)
    logger.info(
        "Iniciando serviço de coleta de clima (Python)",
        extra={"service": settings.service_name},
    )

    client = OpenWeatherClient(
        api_key=settings.openweather_api_key,
        base_url="https://api.openweathermap.org/data/2.5",
    )
    producer = build_default_producer()

    try:
        producer.connect()
    except Exception as exc:
        logger.exception("Falha ao conectar ao RabbitMQ na inicialização", exc_info=exc)
        sys.exit(1)

    try:
        run_loop(client, producer, settings.collect_interval_seconds)
    finally:
        logger.info("Fechando conexão com RabbitMQ...")
        producer.close()
        logger.info("Serviço finalizado.")


if __name__ == "__main__":
    main()
