from pathlib import Path

readme_text = """# GDASH — Desafio Técnico (Versão Simplificada)

Este projeto implementa um pipeline completo para coleta, processamento e visualização de dados climáticos, utilizando múltiplas tecnologias integradas.

Obs: Nunca envio credenciais reais ou arquivos .env para repositórios públicos. 
Neste projeto, deixei um arquivo .env de exemplo apenas para facilitar a avaliação 
do desafio e permitir que tudo rode imediatamente.

## Tecnologias

- **Python** – coleta dados da Open-Meteo  
- **RabbitMQ** – fila de mensagens  
- **Go** – worker consumidor da fila  
- **NestJS + MongoDB** – API e persistência  
- **React + Vite + Tailwind** – dashboard  
- **Docker Compose** – orquestra todos os serviços  

---

## Fluxo de Dados

Python (coleta clima) → RabbitMQ → Go Worker → NestJS → MongoDB → Frontend

---

## Como rodar

1. Configure o `.env`:

MONGO_URI=mongodb://mongo:27017/weather  
JWT_SECRET=changeme  
RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/  
VITE_API_URL=http://localhost:3000  
OPEN_METEO_LAT=-25.0  
OPEN_METEO_LON=-52.0  
CITY_NAME=MinhaCidade  

2. Suba tudo:

`docker compose up --build`

3. Acesse:

- Frontend: http://localhost:5173  
- API: http://localhost:3000/api  
- RabbitMQ UI: http://localhost:15672  

---

## Login padrão

Email: admin@example.com  
Senha: 123456  

---

## Funcionalidades

- Coleta automática de clima (Open-Meteo)
- Processamento via RabbitMQ
- Armazenamento no MongoDB
- Geração de insights simples
- Dashboard com:
  - Últimos dados
  - Tabela histórica
  - Exportação CSV/XLSX

---

## Vídeo

https://www.youtube.com/watch?v=QfEvIZOvDlM

"""

# Save file
Path("/mnt/data/README.md").write_text(readme_text)

"/mnt/data/README.md"
