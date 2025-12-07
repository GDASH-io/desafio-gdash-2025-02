import pika
import json
from typing import Dict, Any
import logging
from config import settings

logger = logging.getLogger(__name__)

def enviar_para_rabbitmq(dados: Dict[str, Any]) -> bool:
    
    import time
    
    max_retries = 5
    retry_delay = 5

    for attempt in range(max_retries):
        try:
            connection = pika.BlockingConnection(pika.URLParameters(settings.RABBITMQ_URL))
            channel = connection.channel()

            
            channel.queue_declare(queue=settings.NAME, durable=True)

            # Converter
            mensagem = json.dumps(dados, ensure_ascii=False)
            channel.basic_publish(
                exchange='',
                routing_key=settings.NAME,
                body=mensagem,
                properties=pika.BasicProperties(delivery_mode=2)  
            )

            logger.info(f"Dados enviados para a fila '{settings.NAME}': {dados}")
            connection.close()
            return True

        except Exception as e:
            logger.error(f"Tentativa {attempt + 1}/{max_retries} falhou: {e}")
            if attempt < max_retries - 1:
                time.sleep(retry_delay)
            else:
                logger.error("Todas as tentativas de conexão falharam.")
                return False