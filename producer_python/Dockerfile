FROM python:3.10-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

RUN mkdir -p .cache

ENV RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
ENV QUEUE_NAME=weather_queue

# Comando para executar
CMD ["python", "-m", "app.main"]

