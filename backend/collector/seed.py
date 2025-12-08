#!/usr/bin/env python3
"""
Script de seed para popular o banco com dados históricos das últimas 10 horas.
Coleta dados de hora em hora, começando de 10 horas atrás até 1 hora atrás.
"""

import os
import sys
import requests
from datetime import datetime, timedelta
from typing import Optional, Dict
from pathlib import Path

# Adicionar o diretório atual ao path para importar módulos locais
sys.path.insert(0, str(Path(__file__).parent))

from config import (
    LOCATION_NAME,
    LOCATION_LATITUDE,
    LOCATION_LONGITUDE,
    OPEN_METEO_BASE_URL,
    WEATHER_CODE_MAP
)
from dotenv import load_dotenv

# Carregar variáveis de ambiente
env_path = Path(__file__).parent.parent.parent / '.env'
load_dotenv(env_path)

API_URL = os.getenv('API_URL', 'http://api:3000')


def get_weather_data_for_timestamp(
    latitude: float,
    longitude: float,
    location_name: str,
    target_timestamp: datetime
) -> Optional[Dict]:
    """
    Busca dados climáticos para um timestamp específico usando a API Open-Meteo.
    Como a API não retorna dados históricos exatos, vamos usar dados atuais
    mas com o timestamp ajustado.
    """
    try:
        # Usar a API de histórico da Open-Meteo se disponível
        # Formato: https://api.open-meteo.com/v1/forecast?latitude=X&longitude=Y&hourly=...
        # Para histórico, usar: https://archive-api.open-meteo.com/v1/archive
        
        # Tentar usar a API de histórico primeiro
        archive_url = 'https://archive-api.open-meteo.com/v1/archive'
        
        # Formatar data no formato YYYY-MM-DD
        date_str = target_timestamp.strftime('%Y-%m-%d')
        hour = target_timestamp.hour
        
        params = {
            'latitude': latitude,
            'longitude': longitude,
            'start_date': date_str,
            'end_date': date_str,
            'hourly': 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature,precipitation_probability',
            'timezone': 'America/Sao_Paulo',
        }
        
        try:
            response = requests.get(archive_url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            # Extrair dados do horário específico
            hourly = data.get('hourly', {})
            times = hourly.get('time', [])
            
            # Encontrar o índice mais próximo do horário desejado
            target_time_str = target_timestamp.strftime('%Y-%m-%dT%H:00')
            target_index = None
            
            for i, time_str in enumerate(times):
                if time_str.startswith(target_time_str[:13]):  # Comparar até a hora
                    target_index = i
                    break
            
            if target_index is None:
                # Se não encontrar, usar o primeiro disponível ou dados atuais
                print(f"⚠ Dados históricos não encontrados para {target_time_str}, usando dados atuais")
                return get_current_weather_data(latitude, longitude, location_name, target_timestamp)
            
            # Extrair valores do índice encontrado
            def get_value_at_index(values, idx, default=0):
                if isinstance(values, list) and idx < len(values):
                    val = values[idx]
                    return val if val is not None else default
                return default
            
            temperature_2m = get_value_at_index(hourly.get('temperature_2m', []), target_index, 0)
            apparent_temp = get_value_at_index(hourly.get('apparent_temperature', []), target_index, None)
            humidity_value = get_value_at_index(hourly.get('relative_humidity_2m', []), target_index, 0)
            wind_speed_value = get_value_at_index(hourly.get('wind_speed_10m', []), target_index, 0)
            weather_code = get_value_at_index(hourly.get('weather_code', []), target_index, 0)
            precipitation_probability = get_value_at_index(hourly.get('precipitation_probability', []), target_index, 0.0)
            
            if apparent_temp is None:
                apparent_temp = temperature_2m
            
            rain_probability = precipitation_probability / 100.0 if precipitation_probability > 1 else precipitation_probability
            
            return {
                'timestamp': target_timestamp.isoformat() + 'Z',
                'location': location_name,
                'latitude': latitude,
                'longitude': longitude,
                'temperature': round(temperature_2m, 1),
                'feels_like': round(apparent_temp, 1),
                'humidity': int(humidity_value),
                'wind_speed': round(wind_speed_value, 1),
                'condition': WEATHER_CODE_MAP.get(int(weather_code), 'unknown'),
                'rain_probability': round(rain_probability, 2),
                'raw': {
                    'temperature_2m': temperature_2m,
                    'apparent_temperature': apparent_temp,
                    'relative_humidity_2m': humidity_value,
                    'wind_speed_10m': wind_speed_value,
                    'weather_code': weather_code,
                    'precipitation_probability': precipitation_probability,
                    'time': times[target_index] if target_index < len(times) else None,
                }
            }
            
        except requests.exceptions.RequestException as e:
            print(f"⚠ Erro ao buscar dados históricos: {e}. Usando dados atuais com timestamp ajustado.")
            return get_current_weather_data(latitude, longitude, location_name, target_timestamp)
            
    except Exception as e:
        print(f"✗ Erro ao coletar dados para {location_name} no timestamp {target_timestamp}: {e}")
        return None


def get_current_weather_data(
    latitude: float,
    longitude: float,
    location_name: str,
    target_timestamp: datetime
) -> Optional[Dict]:
    """
    Busca dados climáticos atuais e ajusta o timestamp.
    Usado como fallback quando dados históricos não estão disponíveis.
    """
    try:
        params = {
            'latitude': latitude,
            'longitude': longitude,
            'current': 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature,precipitation_probability',
            'timezone': 'America/Sao_Paulo',
            'forecast_days': 1
        }
        
        response = requests.get(OPEN_METEO_BASE_URL, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        current = data.get('current', {})
        
        def get_first_value(value, default=0):
            if isinstance(value, list) and len(value) > 0:
                return value[0]
            return value if value is not None else default
        
        temperature_2m = get_first_value(current.get('temperature_2m', [0]))
        apparent_temp = get_first_value(current.get('apparent_temperature', []), None)
        humidity_value = get_first_value(current.get('relative_humidity_2m', [0]))
        wind_speed_value = get_first_value(current.get('wind_speed_10m', [0]))
        weather_code = get_first_value(current.get('weather_code', [0]))
        precipitation_probability = get_first_value(current.get('precipitation_probability', [0]), 0.0)
        
        if apparent_temp is None:
            apparent_temp = temperature_2m
        
        rain_probability = precipitation_probability / 100.0 if precipitation_probability > 1 else precipitation_probability
        
        return {
            'timestamp': target_timestamp.isoformat() + 'Z',
            'location': location_name,
            'latitude': latitude,
            'longitude': longitude,
            'temperature': round(temperature_2m, 1),
            'feels_like': round(apparent_temp, 1),
            'humidity': int(humidity_value),
            'wind_speed': round(wind_speed_value, 1),
            'condition': WEATHER_CODE_MAP.get(int(weather_code), 'unknown'),
            'rain_probability': round(rain_probability, 2),
            'raw': current
        }
    except Exception as e:
        print(f"✗ Erro ao coletar dados atuais: {e}")
        return None


def send_to_api(weather_data: Dict, api_url: str) -> bool:
    """Envia dados climáticos para o endpoint POST /weather/logs da API."""
    try:
        url = f"{api_url}/weather/logs"
        response = requests.post(
            url,
            json=weather_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        response.raise_for_status()
        return True
    except requests.exceptions.RequestException as e:
        print(f"✗ Erro ao enviar para API: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"  Status: {e.response.status_code}")
            print(f"  Response: {e.response.text[:200]}")
        return False


def main():
    """Função principal que executa o seed."""
    print("=" * 60)
    print("Seed Service - Populando dados históricos")
    print("=" * 60)
    print(f"API URL: {API_URL}")
    print(f"Localização: {LOCATION_NAME}")
    print("=" * 60)
    
    # Calcular timestamps das últimas 10 horas (de hora em hora)
    # Manter os minutos e segundos do horário atual, apenas subtrair as horas
    now = datetime.utcnow()
    
    # Gerar timestamps das últimas 10 horas
    # Se rodar às 22:34, terá dados de 13:34, 14:34, ..., 21:34
    timestamps = []
    for i in range(10, 0, -1):  # De 10 horas atrás até 1 hora atrás
        timestamp = now - timedelta(hours=i)
        timestamps.append(timestamp)
    
    print(f"\nGerando dados para {len(timestamps)} timestamps:")
    for ts in timestamps:
        print(f"  - {ts.strftime('%Y-%m-%d %H:%M:%S')} UTC")
    print()
    
    success_count = 0
    error_count = 0
    
    # Processar cada timestamp
    for i, target_timestamp in enumerate(timestamps, 1):
        print(f"[{i}/{len(timestamps)}] Coletando dados para {target_timestamp.strftime('%Y-%m-%d %H:%M:%S')} UTC...")
        
        weather_data = get_weather_data_for_timestamp(
            LOCATION_LATITUDE,
            LOCATION_LONGITUDE,
            LOCATION_NAME,
            target_timestamp
        )
        
        if not weather_data:
            print(f"✗ Falha ao coletar dados para {target_timestamp}")
            error_count += 1
            continue
        
        print(f"  ✓ Dados coletados: {weather_data['temperature']}°C, {weather_data['humidity']}% umidade")
        
        if send_to_api(weather_data, API_URL):
            print(f"  ✓ Dados enviados com sucesso para a API")
            success_count += 1
        else:
            print(f"  ✗ Falha ao enviar dados para a API")
            error_count += 1
        
        print()
    
    # Resumo
    print("=" * 60)
    print("Resumo do Seed")
    print("=" * 60)
    print(f"✓ Sucessos: {success_count}")
    print(f"✗ Erros: {error_count}")
    print(f"Total: {success_count + error_count}")
    print("=" * 60)


if __name__ == '__main__':
    main()

