# Coletor Python

Serviço responsável por **coletar periodicamente dados de clima** da API pública **Open-Meteo** e **publicar mensagens em uma fila RabbitMQ**, que depois são consumidas pelo worker em Go.

Fluxo:

1. Lê configurações do `.env` (coordenadas, timezone, fila RabbitMQ, intervalo).
2. Consulta a Open-Meteo para pegar o clima atual da localização configurada.
3. Normaliza os dados (temperatura, umidade, vento, chuva, nuvens etc.).
4. Envia um JSON para a fila no RabbitMQ.
5. Repete o processo a cada `$INTERVAL_MINUTES` minutos (Padrão 60).

Implementação em [`collector.py`](collector-py/collector.py).

---

## 1. Configuração de ambiente

### 1.1. Arquivo `.env`

Na pasta [`collector-py`](collector-py):

1. Crie um `.env` baseado em [`collector-py/.env.example`](collector-py/.env.example):

```env
RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
QUEUE_NAME=weather-data
INTERVAL_MINUTES=60

TIMEZONE=America/Sao_Paulo
LATITUDE=-23.55
LONGITUDE=-46.63
LOCATION_NAME=Sao Paulo, BR
```

**Variáveis principais:**

- `RABBITMQ_URL` – URL de conexão com o RabbitMQ (com usuário/senha/host/porta).
- `QUEUE_NAME` – Nome da fila onde as mensagens serão publicadas.
- `INTERVAL_MINUTES` – Intervalo em minutos entre coletas.
- `TIMEZONE` – Timezone (ex.: `America/Sao_Paulo`).
- `LATITUDE` / `LONGITUDE` – Coordenadas da localidade monitorada.
- `LOCATION_NAME` – Nome da cidade que os dados estão sendo coletados.

---

## 2. Como rodar localmente (sem Docker)

### 2.1. Pré-requisitos

- Python 3.11+
- RabbitMQ acessível (local ou em container)

### 2.2. Criar e ativar venv (opcional, recomendado)

```sh
cd collector-py
python -m venv .venv
source .venv/bin/activate        # Linux/macOS
# .venv\Scripts\activate        # Windows
```

### 2.3. Instalar dependências

```sh
pip install -r requirements.txt
```

Principais libs:

- `openmeteo-requests`, `requests-cache`, `retry-requests` – acesso resiliente à Open-Meteo.
- `pika` – cliente RabbitMQ.
- `schedule` – agendamento simples em Python.
- `pandas`, `numpy`, `pytz` – manipulação de datas/horários e arrays.

### 2.4. Executar o coletor

```sh
python collector.py
```

A aplicação:

- Faz uma coleta imediata.
- Agenda chamadas de coleta a cada `INTERVAL_MINUTES`.
- Fica em loop chamando o `schedule.run_pending()`.

Saída típica no console:

- Log com dados do clima normalizados (em JSON).
- Log de envio para a fila RabbitMQ.

---

## 3. Como rodar via Docker

O serviço já está integrado ao [`docker-compose.yml`](../docker-compose.yml) da raiz.

### 3.1. Usando o docker-compose da raiz

Na pasta raiz [`WeatherDashboard`](../):

1. Certifique-se de que [`collector-py/.env`](collector-py/.env) está configurado.
2. Suba o ambiente completo (ou apenas o serviço `collector`):

```sh
docker compose up -d --build collector
# ou tudo:
# docker compose up -d --build
```

O container:

- Executa `collector.py` dentro do Python 3.11 (imagem definida em [`collector-py/Dockerfile`](collector-py/Dockerfile)).
- Usa as variáveis de ambiente definidas no `.env` mapeado pelo compose.

---

## 4. Estrutura do projeto

Arquivos principais em [`collector-py`](collector-py):

- [`collector.py`](collector-py/collector.py) – script principal.
- [`requirements.txt`](collector-py/requirements.txt) – dependências Python.
- [`.env.example`](collector-py/.env.example) – exemplo de configuração.
- [`Dockerfile`](collector-py/Dockerfile) – build para container.

### 4.1. `collector.py` – visão geral

Trechos principais:

#### Carregamento de configuração

```py
from dotenv import load_dotenv
load_dotenv()

LATITUDE = float(os.getenv("LATITUDE", "-23.55"))
LONGITUDE = float(os.getenv("LONGITUDE", "-46.63"))
LOCATION_NAME = os.getenv("LOCATION_NAME", "Sao Paulo, BR")

INTERVAL_MINUTES = int(os.getenv("INTERVAL_MINUTES", "60"))
TIMEZONE = os.getenv("TIMEZONE", "America/Sao_Paulo")

RABBITMQ_URL = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
QUEUE_NAME = os.getenv("QUEUE_NAME", "weather-data")
```

#### Cliente Open-Meteo com cache e retry

```py
_cache_session = requests_cache.CachedSession(".cache", expire_after=300)
_retry_session = retry(_cache_session, retries=5, backoff_factor=0.2)
_openmeteo = openmeteo_requests.Client(session=_retry_session)
```

#### Coleta de dados da Open-Meteo

```py
def fetch_weather_from_open_meteo():
    params = {
        "latitude": LATITUDE,
        "longitude": LONGITUDE,
        "hourly": [
            "temperature_2m",
            "relative_humidity_2m",
            "wind_speed_10m",
            "precipitation_probability",
            "precipitation",
            "cloud_cover",
        ],
        "timezone": TIMEZONE,
    }

    responses = _openmeteo.weather_api(OPEN_METEO_URL, params=params)
    response = responses[0]
    hourly = response.Hourly()

    hourly_temperature_2m = hourly.Variables(0).ValuesAsNumpy()
    hourly_relative_humidity_2m = hourly.Variables(1).ValuesAsNumpy()
    hourly_wind_speed_10m = hourly.Variables(2).ValuesAsNumpy()
    hourly_precip_prob = hourly.Variables(3).ValuesAsNumpy()
    hourly_precip = hourly.Variables(4).ValuesAsNumpy()
    hourly_clouds = hourly.Variables(5).ValuesAsNumpy()

    # Seleciona o primeiro índice (horário mais recente)
    idx = 0
    tz = pytz.timezone(TIMEZONE)
    timestamp = datetime.now(tz).isoformat()

    temperature = float(hourly_temperature_2m[idx])
    humidity = float(hourly_relative_humidity_2m[idx])
    wind_speed = float(hourly_wind_speed_10m[idx])
    precip_prob = float(hourly_precip_prob[idx])
    precip = float(hourly_precip[idx])
    clouds = float(hourly_clouds[idx])

    normalized = {
        "location": LOCATION_NAME,
        "timestamp": timestamp,
        "temperature": temperature,
        "humidity": humidity,
        "wind_speed": wind_speed,
        "clouds": clouds,
        "rain_probability": precip_prob / 100.0,
        "rain_amount": precip,
    }

    return normalized
```

**Observações:**

- `rain_probability` é normalizada para um valor entre $0$ e $1$.
- `timestamp` é gerado com timezone configurado (`TIMEZONE`).
- Os arrays retornados pela Open-Meteo são convertidos para `float` nativo.

#### Envio da mensagem para RabbitMQ

```py
def send_to_queue(message: dict):
    params = pika.URLParameters(RABBITMQ_URL)
    connection = pika.BlockingConnection(params)
    channel = connection.channel()

    channel.queue_declare(queue=QUEUE_NAME, durable=True)

    body = json.dumps(message, ensure_ascii=False)
    channel.basic_publish(
        exchange="",
        routing_key=QUEUE_NAME,
        body=body.encode("utf-8"),
        properties=pika.BasicProperties(
            delivery_mode=2,
            content_type="application/json; charset=utf-8",
        ),
    )

    print(f"[{datetime.now().isoformat()}] Sent to RabbitMQ queue '{QUEUE_NAME}'")
    connection.close()
```

- Declara a fila como **durable**.
- Publica mensagens persistentes (`delivery_mode=2`).
- Usa JSON UTF-8.

#### Job de coleta e loop principal

```py
def job():
    try:
        weather = fetch_weather_from_open_meteo()

        print(f"[{datetime.now().isoformat()}] Weather data:")
        print(json.dumps(weather, ensure_ascii=False, indent=2))

        send_to_queue(weather)
    except Exception as e:
        print(f"[ERROR] Failed to collect/send weather data: {e}")


def main():
    print(
        f"Starting Open-Meteo collector for '{LOCATION_NAME}' "
        f"({LATITUDE}, {LONGITUDE}) every {INTERVAL_MINUTES} minutes..."
    )

    job()
    schedule.every(INTERVAL_MINUTES).minutes.do(job)

    try:
        while True:
            schedule.run_pending()
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[INFO] Collector stopped by user.")


if __name__ == "__main__":
    main()
```

---

## 5. Formato da mensagem enviada na fila

Exemplo de payload JSON enviado para a fila `$QUEUE_NAME`:

```json
{
  "location": "Palotina, BR",
  "timestamp": "2025-01-01T10:00:00-03:00",
  "temperature": 26.4,
  "humidity": 78.0,
  "wind_speed": 3.2,
  "clouds": 60.0,
  "rain_probability": 0.35,
  "rain_amount": 1.2
}
```

O **worker Go** em [`worker-go`](../worker-go) consome essa estrutura, transforma no DTO esperado pela API NestJS e envia para o endpoint `/api/weather`.

---

## 6. Dicas e troubleshooting

- **Nada chegando na fila**:
  - Verifique `RABBITMQ_URL` e `QUEUE_NAME`.
  - Veja o dashboard do RabbitMQ em `http://localhost:15672/` (padrão `guest/guest`).
- **Erro ao consumir na API/worker**:
  - Confirme que worker e API esperam os mesmos campos (veja README de [`worker-go`](../worker-go) e [`api-nest`](../api-nest/README.md)).
- **Dados incorretos de localização**:
  - Ajuste `LATITUDE`, `LONGITUDE` e `LOCATION_NAME` no `.env`.
- **Intervalo muito curto**:
  - Cuidado ao diminuir `INTERVAL_MINUTES` para não exceder limites da API Open-Meteo.

Para detalhes de como os dados são persistidos e exibidos (API + frontend), veja também:

- [`api-nest/README.md`](../api-nest/README.md)
- [`frontend-react/README.md`](../frontend-react/README.md)