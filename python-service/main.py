import os 
import requests # Requisições http
import time # Biblioteca padrão do python
from dotenv import load_dotenv
from wheather_api import getDataOpenWheather
from publisher import addToQueue
from format_time import get_current_time_brt

# Carregar as variáveis de ambiente do arquivo .env
load_dotenv()

# Obter as variáveis de ambiente
api_url = os.getenv('API_URL_OPEN_WHEATER')
api_key = os.getenv('API_OPEN_WHEATER_KEY')

lat = -23.5613
lon = -46.6563 # Coordenadas
exclude = "minutely,hourly,daily,alert,flags"  # Exemplo: Partes da resposta que queremos exclui

def start_routine():
    print(f"{get_current_time_brt()} - Executando rotina do script de coleta de dados climáticos", flush=True)
    try:
        weatherData = getDataOpenWheather(api_url, lat, lon, exclude, api_key)
        addToQueue(weatherData)
    except Exception as e:
        error_type = type(e).__name__  # Captura o tipo da exceção
        print(f"{get_current_time_brt()} - Erro ao fazer a requisição: {error_type} - {e}", flush=True)

    print(f"{get_current_time_brt()} - Finalizado a rotina do script", flush=True)


while True:
    print("Script", flush=True)
    start_routine()
    time.sleep(3600)
    
