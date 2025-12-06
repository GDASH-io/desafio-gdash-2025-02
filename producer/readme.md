# 🌦️ Producer de Dados Meteorológicos (Python → RabbitMQ → Backend)

O **Producer** é um microserviço em **Python** responsável por coletar periodicamente dados meteorológicos, normalizá-los, gerar insights usando modelos de IA gratuitos e enviar tudo para a fila do **RabbitMQ**, onde outros serviços (como o Worker e o Backend) farão o processamento.

Ele também expõe uma **API FastAPI** para consultas sob demanda, healthcheck e disparo manual de coleta/insights.

---

## ✨ Funcionalidades

### 🔄 Coleta automática (agendada)

* Consulta a API **Open-Meteo** a cada `PRODUCER_INTERVAL_MINUTES`.
* Permite coleta sob demanda via endpoint:
  `GET /search?city=BH&lat=-19.92&lon=-43.93`
* Dados extraídos:

  * Temperatura
  * Umidade
  * Velocidade do vento
  * Condição do céu
  * Probabilidade de chuva
  * Timestamp ISO8601

### 📦 Normalização dos dados

Retorno padronizado:

```json
{
  "location": "Belo Horizonte",
  "lat": -19.9208,
  "lon": -43.9378,
  "timestamp": "2025-02-01T12:00:00Z",
  "temperature_c": 26.4,
  "humidity_pct": 72,
  "wind_speed_m_s": 3.2,
  "condition": "partly_cloudy",
  "precip_probability_pct": 10
}
```

### 🤖 Geração de insights (IA)

* Utiliza modelos **gratuitos** (transformers pequenos ou regras heurísticas).
* Exemplos:

  * "Temperatura acima da média desta semana."
  * "Alta probabilidade de chuva nas próximas horas."

### 🐇 Produção para RabbitMQ

* Publica os dados normalizados e insights na fila configurada.
* Conexão assíncrona com `aio_pika`.

---

## 🧱 Arquitetura de Pastas

```
producer/
├─ README.md
├─ requirements.txt
├─ src/
│  ├─ main.py               # Inicializa app + scheduler
│  ├─ config.py             # Carrega .env via Pydantic
│  ├─ models.py             # WeatherReading, Insight...
│  ├─ collector.py          # Cliente Open-Meteo
│  ├─ normalizer.py         # Normalização dos dados brutos
│  ├─ rabbitmq_producer.py  # Conexão + publish no RabbitMQ
│  ├─ insights.py           # Engine de insights (IA/regra)
│  ├─ api.py                # FastAPI endpoints
│  └─ scheduler.py          # Agendamento APScheduler
└─ tests/
   ├─ test_collector.py
   └─ ...
```

---

## ⚙️ Variáveis de Ambiente (`.env.example`)

```env
# ----------------------
# RabbitMQ
# ----------------------
RABBITMQ_URL=amqp://guest:guest@enock-rabbitmq:5672/

# ----------------------
# API Meteorológica
# ----------------------
OPENMETEO_URL=https://api.open-meteo.com/v1/forecast
LOCATION_LAT=-19.9208
LOCATION_LON=-43.9378

# Intervalo entre coletas
PRODUCER_INTERVAL_MINUTES=60

# ----------------------
# Producer Interno
# ----------------------
PRODUCER_QUEUE=weather_data_queue
```

---

## ▶️ Rodando Localmente (sem Docker)

### 1️⃣ Criar ambiente virtual

```sh
python -m venv .venv
source .venv/bin/activate
```

### 2️⃣ Instalar dependências

```sh
pip install -r requirements.txt
```

### 3️⃣ Criar arquivo `.env`

```sh
cp .env.example .env
```

### 4️⃣ Rodar o serviço

```sh
python src/main.py
```

A API estará disponível em:

👉 `http://localhost:8000/docs`

---

## 🐳 Execução com Docker

### Build da imagem

```sh
docker build -t producer .
```

### Rodar

```sh
docker run --env-file .env producer
```

---

## 📡 Endpoints Principais

### `GET /health`

Healthcheck geral.

### `GET /search`

Consulta sob demanda
Exemplo:

```
/search?lat=-19.92&lon=-43.93
```

### `POST /collect`

Força uma coleta manual.

### `POST /insights`

Gera insights a partir de dados existentes.

---

## ✔️ Testes

Rodar testes com pytest:

```sh
pytest -v
```

---

## 📌 Fluxo Geral

1. Scheduler dispara a coleta automática
2. Coletor chama a API Open-Meteo
3. Normalizador padroniza o payload
4. Insights são gerados (IA/regra)
5. Producer publica no RabbitMQ
6. Worker consome → Backend persiste no Mongo

