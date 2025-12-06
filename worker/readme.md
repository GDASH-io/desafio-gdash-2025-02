# Fila (Go + RabbitMQ)

O **worker em Go** é responsável por:

- Consumir mensagens da fila RabbitMQ;  
- Validar e transformar os dados, se necessário;  
- Enviar os registros para a **API NestJS** (por exemplo, um endpoint como `POST /api/weather/logs`);  
- Confirmar as mensagens com **ack/nack**, implementar **retry básico**;  
- Registrar logs das operações principais.



