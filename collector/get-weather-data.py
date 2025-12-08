import requests
from dotenv import load_dotenv
import os
import time
import pika
import json
from datetime import datetime

load_dotenv()

def get_weather_data():
    """Coleta dados do OpenWeather e normaliza para formato consistente"""
    open_weather_map_api_key = os.getenv("OPEN_WEATHER_MAP_API_KEY")
    open_weather_base_url = os.getenv("OPEN_WEATHER_BASE_URL", "https://api.openweathermap.org")
    lat = os.getenv("LATITUDE", "-27.55")
    lon = os.getenv("LONGITUDE", "-48.63")

    if not open_weather_map_api_key:
        print("ERRO: OPEN_WEATHER_MAP_API_KEY não está definida!")
        return None

    # Garantir que a URL base não tenha /data/2.5 duplicado
    if "/data/2.5" in open_weather_base_url:
        base_url = open_weather_base_url
    else:
        base_url = f"{open_weather_base_url}/data/2.5"
    
    get_weather_data_url = f"{base_url}/weather?lat={lat}&lon={lon}&appid={open_weather_map_api_key}&units=metric&lang=pt_br"

    try:
        print(f"[DEBUG] Fazendo requisição para: {get_weather_data_url.replace(open_weather_map_api_key, '***')}")
        response = requests.get(get_weather_data_url, timeout=10)
        
        if response.status_code == 401:
            error_data = response.json() if response.content else {}
            print(f"ERRO 401: Chave da API inválida ou não fornecida.")
            print(f"Resposta da API: {error_data}")
            print(f"Chave usada (primeiros 10 chars): {open_weather_map_api_key[:10] if open_weather_map_api_key else 'NENHUMA'}...")
            print(f"Verifique se a variável OPEN_WEATHER_MAP_API_KEY está configurada corretamente no .env")
            return None
        
        response.raise_for_status()
        weather_data = response.json()
        print(f"[DEBUG] Dados coletados com sucesso de {weather_data.get('name', 'cidade desconhecida')}")
        
        # Normalizar dados para formato consistente
        normalized_data = {
            "temperatura": weather_data.get("main", {}).get("temp"),
            "temperatura_min": weather_data.get("main", {}).get("temp_min"),
            "temperatura_max": weather_data.get("main", {}).get("temp_max"),
            "umidade": weather_data.get("main", {}).get("humidity"),
            "pressao": weather_data.get("main", {}).get("pressure"),
            "velocidade_vento": weather_data.get("wind", {}).get("speed"),
            "direcao_vento": weather_data.get("wind", {}).get("deg"),
            "condicao": weather_data.get("weather", [{}])[0].get("main", ""),
            "descricao": weather_data.get("weather", [{}])[0].get("description", ""),
            "cidade": weather_data.get("name", ""),
            "pais": weather_data.get("sys", {}).get("country", ""),
            "latitude": weather_data.get("coord", {}).get("lat"),
            "longitude": weather_data.get("coord", {}).get("lon"),
            "timestamp": datetime.utcnow().isoformat(),
            "raw_data": weather_data  # Manter dados originais para referência
        }
        
        return normalized_data
    except requests.exceptions.RequestException as e:
        print(f"Erro ao buscar dados do clima: {e}")
        return None
    except (KeyError, ValueError) as e:
        print(f"Erro ao processar dados do clima: {e}")
        return None
    except Exception as e:
        print(f"Erro inesperado: {e}")
        return None


def get_rabbitmq_channel():
    """Cria conexão e canal com RabbitMQ"""
    rabbitmq_host = os.getenv("RABBITMQ_HOST", "amqp://admin:admin@rabbitmq:5672/")
    
    print(f"[DEBUG] Tentando conectar ao RabbitMQ: {rabbitmq_host.replace('admin:admin@', '***:***@')}")
    
    try:
        params = pika.URLParameters(rabbitmq_host)
        connection = pika.BlockingConnection(params)
        channel = connection.channel()
        channel.queue_declare(queue="weather_data", durable=True)
        print("[DEBUG] Conectado ao RabbitMQ com sucesso!")
        return channel, connection
    except pika.exceptions.AMQPConnectionError as e:
        print(f"ERRO de conexão AMQP: {e}")
        print(f"Tipo do erro: {type(e).__name__}")
        raise
    except Exception as e:
        print(f"ERRO ao conectar no RabbitMQ: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise


def publish_to_weather_data_queue(channel, body):
    """Publica mensagem na fila do RabbitMQ"""
    try:
        channel.basic_publish(
            exchange="",
            routing_key="weather_data",
            body=body,
            properties=pika.BasicProperties(
                delivery_mode=2,  # Torna mensagem persistente
                content_type="application/json"
            )
        )
        print(f"[✓] Dados enviados para a fila: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    except Exception as e:
        print(f"Erro ao publicar mensagem: {e}")
        raise


def main():
    """Loop principal de coleta de dados"""
    print("Iniciando coletor de dados climáticos...")
    
    # Aguardar RabbitMQ estar pronto com retry
    max_retries = 10
    retry_delay = 5
    channel = None
    connection = None
    
    for attempt in range(max_retries):
        try:
            channel, connection = get_rabbitmq_channel()
            print("Conectado ao RabbitMQ com sucesso!")
            break
        except Exception as e:
            if attempt < max_retries - 1:
                print(f"Tentativa {attempt + 1}/{max_retries} falhou. Aguardando {retry_delay}s...")
                time.sleep(retry_delay)
            else:
                print(f"Falha ao conectar no RabbitMQ após {max_retries} tentativas: {e}")
                import traceback
                traceback.print_exc()
                return
    
    if not channel or not connection:
        print("Não foi possível estabelecer conexão com RabbitMQ")
        return

    interval = int(os.getenv("COLLECTION_INTERVAL", "120"))  # 2 minutos por padrão
    
    try:
        while True:
            weather_data = get_weather_data()
            if weather_data is not None:
                body = json.dumps(weather_data, ensure_ascii=False)
                try:
                    publish_to_weather_data_queue(channel, body)
                except Exception as e:
                    print(f"Erro ao enviar dados: {e}")
                    # Tentar reconectar
                    try:
                        connection.close()
                        channel, connection = get_rabbitmq_channel()
                    except:
                        print("Falha ao reconectar. Tentando novamente no próximo ciclo...")
            else:
                print(f"[!] Não foi possível coletar dados do clima em {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            
            time.sleep(interval)
    except KeyboardInterrupt:
        print("\nEncerrando coletor...")
    finally:
        try:
            connection.close()
        except:
            pass


if __name__ == "__main__":
    main()

