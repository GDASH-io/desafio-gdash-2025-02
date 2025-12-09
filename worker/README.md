# Worker Service (Go)

Consumidor da fila responsável por:

- Ler mensagens normalizadas do RabbitMQ.
- Validar/deserializar o JSON.
- Enviar cada registro para a API NestJS (POST /api/weather/logs).
- Usar ack em caso de sucesso e nack com requeue em caso de erro.

Variáveis de ambiente:

- RABBITMQ_URI ou RABBIT_URL – URI do RabbitMQ.
- QUEUE_NAME – nome da fila (default: weather_data).
- API_URL – endpoint de destino (default: http://api:3000/api/weather/logs).
- WORKER_PREFETCH – quantidade de mensagens em prefetch (default: 10).
