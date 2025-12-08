import requests  
from format_time import get_current_time_brt

def normalizeData(data):
    print(f"{get_current_time_brt()} - Normalizando os dados...", flush=True)
    weather_info = {
        # Campos ajustados para camelCase para corresponder ao Schema Mongoose/NestJS DTO
        "pais": data["sys"]["country"],
        "cidade": "São Paulo",
        "temperaturaAtual": round(data["main"]["temp"] - 273.15, 2),  # Convertendo de Kelvin para Celsius
        "sensacaoTermica": round(data["main"]["feels_like"] - 273.15, 2),
        "temperaturaMin": round(data["main"]["temp_min"] - 273.15, 2),
        "temperaturaMax": round(data["main"]["temp_max"] - 273.15, 2),
        "pressao": data["main"]["pressure"],
        "umidade": data["main"]["humidity"],
        "descricaoClima": data["weather"][0]["description"],  # Ex: "poucas nuvens"
        "ventoVelocidade": data["wind"]["speed"],  # Em metros por segundo
        "ventoDirecao": data["wind"]["deg"],  # Em graus
        "nuvens": data["clouds"]["all"],  # % de nuvens
        "horaAtual": get_current_time_brt().strftime('%Y-%m-%d %H:%M:%S') # 💡 Ajustado para horaAtual
    }
    return weather_info

# Função para buscar dados na API OpenWeather
def getDataOpenWheather(api_url, lat, lon, exclude, api_key):
    print(f"{get_current_time_brt()} - Iniciando a requisição de dados da API OpenWeather", flush=True)
    # Montando a URL correta com os parâmetros necessários
    url = f"{api_url}?lat={str(lat)}&lon={str(lon)}&exclude={exclude}&appid={api_key}&lang=pt_br"
    
    response = requests.get(url)
        
    if response.status_code == 200:
        data = response.json()
        print(f"{get_current_time_brt()} - Dados da API:", data, flush=True)
        normalized_data = normalizeData(data)
        return normalized_data
    else:
        print(f"{get_current_time_brt()} - Erro na requisição. Status Code: {response.status_code}", flush=True)
        return None
    
