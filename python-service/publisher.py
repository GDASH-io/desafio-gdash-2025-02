import pika
import time
from datetime import datetime
from format_time import get_current_time_brt
import json 

def connect_rabbitmq():
    retries = 5
    for i in range(retries):
        try:
            connection = pika.BlockingConnection(pika.ConnectionParameters('rabbitmq'))
            channel = connection.channel()
            print("Conectado ao RabbitMQ!")
            return channel  # Retorna o canal de conexão
        except Exception as e:
            print(f"Erro ao conectar ao RabbitMQ: {e}. Tentando novamente...")
            time.sleep(5)  # Espera 5 segundos antes de tentar novamente
    raise Exception("Não foi possível conectar ao RabbitMQ após várias tentativas.")


def addToQueue(data):
    if not data:
        print(f"{get_current_time_brt()} - Dados inválidos no script publisher", flush=True)
        return None

    try:
        message = json.dumps(data)  # Serializando o dado para JSON
    except TypeError as e:
        print(f"{get_current_time_brt()} - Erro ao serializar os dados para JSON: {e}", flush=True)
        return None

    channel = connect_rabbitmq()
    
    # Declarando um Exchange 
    exchange_name = 'my_exchange'
    channel.exchange_declare(exchange=exchange_name,
                            exchange_type='direct',  # Direct = específico
                            durable=True)

    # Declarando uma fila
    queue_name = 'my_queue'
    channel.queue_declare(queue=queue_name, durable=True)

    # Ligando a fila ao exchange = Roteador
    channel.queue_bind(exchange=exchange_name,
                    queue=queue_name,
                    routing_key='my_route')  # Routing key que define a ligação entre a fila e o exchange

    # Manda uma mensagem no exchange
    channel.basic_publish(exchange=exchange_name,
                        routing_key='my_route',
                        body=message,
                        properties=pika.BasicProperties(
                            delivery_mode=2,  # Torna a mensagem persistente
                        ))

    print(f"{get_current_time_brt()} - Enviado para o exchange '{exchange_name}' na rota 'my_route'.", flush=True)

    # Fechando a conexão
    channel.close()