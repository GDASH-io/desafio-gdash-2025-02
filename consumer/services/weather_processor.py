import json
from consumer.utils.logger import logger


class WeatherProcessor:
    def process(self, message):
        try:
            data = json.loads(message.replace("'", '"'))
            logger.info(f"Processando clima: {data}")
        except Exception as e:
            logger.error(f"Erro ao processar mensagem: {e}")
