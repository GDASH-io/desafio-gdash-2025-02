# 🌦️ Weather Monitoring System

Sistema completo de monitoramento meteorológico com arquitetura de microserviços, incluindo coleta automatizada de dados, processamento distribuído, armazenamento em banco de dados NoSQL e interface web moderna.

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)
![Go](https://img.shields.io/badge/Go-00ADD8?logo=go&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?logo=rabbitmq&logoColor=white)

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Arquitetura](#️-arquitetura)
- [Tecnologias](#-tecnologias)
- [Funcionalidades](#-funcionalidades)
- [Instalação e Execução](#-instalação-e-execução)
- [Desenvolvimento Local](#-desenvolvimento-local)
- [Deploy no Railway](#-deploy-no-railway)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [API Endpoints](#-api-endpoints)
- [Troubleshooting](#-troubleshooting)
- [Licença](#-licença)

---

## 🎯 Visão Geral

O **Weather Monitoring System** é uma aplicação full-stack que demonstra uma arquitetura de microserviços completa para coleta, processamento e visualização de dados meteorológicos em tempo real.

### Pipeline de Dados

```
┌─────────────┐      ┌──────────┐      ┌───────────┐      ┌─────────┐      ┌──────────┐      ┌──────────┐
│   Python    │ ───> │ RabbitMQ │ ───> │ Go Worker │ ───> │ NestJS  │ ───> │ MongoDB  │ <─── │  React   │
│  Producer   │      │  Broker  │      │ Consumer  │      │   API   │      │          │      │ Frontend │
└─────────────┘      └──────────┘      └───────────┘      └─────────┘      └──────────┘      └──────────┘
     ↓                                                           ↑                                  ↑
 Open-Meteo API                                          External APIs                      User Interface
```

### Características Principais

- ✅ **Arquitetura de Microserviços**: Serviços independentes e escaláveis
- ✅ **Mensageria Assíncrona**: RabbitMQ para comunicação entre serviços
- ✅ **API RESTful**: Backend NestJS com autenticação JWT
- ✅ **Interface Moderna**: React com Tailwind CSS e dark mode
- ✅ **Containerização**: Docker Compose para orquestração completa
- ✅ **Persistência**: MongoDB para armazenamento de dados
- ✅ **Logs Estruturados**: Sistema de logging em todos os serviços
- ✅ **Pronto para Produção**: Configurações Railway incluídas

---

## 🏗️ Arquitetura

### Serviços

#### 1. **Python Producer** (`Data/`)
- Coleta dados meteorológicos da API Open-Meteo
- Gera insights locais usando IA
- Publica mensagens no RabbitMQ a cada hora
- **Stack**: Python 3.11, Schedule, Pika

#### 2. **RabbitMQ** (Message Broker)
- Gerencia filas de mensagens
- Garante entrega confiável de dados
- Interface de gerenciamento web
- **Portas**: 5672 (AMQP), 15672 (Management UI)

#### 3. **Go Worker** (`go-worker/`)
- Consome mensagens do RabbitMQ
- Processa e valida dados meteorológicos
- Envia dados processados para o backend NestJS
- **Stack**: Go 1.21, RabbitMQ Client

#### 4. **NestJS Backend** (`backend/`)
- API REST com autenticação JWT
- CRUD de usuários e logs meteorológicos
- Integração com APIs externas (Soccer, Weather)
- Exportação de dados (CSV, XLSX)
- **Stack**: NestJS, MongoDB, Mongoose, Passport, JWT

#### 5. **MongoDB** (Database)
- Armazenamento NoSQL de logs meteorológicos
- Coleções: users, weatherlogs
- Persistência em volume Docker
- **Versão**: MongoDB 7.0

#### 6. **React Frontend** (`frontend/`)
- Dashboard interativo com gráficos
- Autenticação e gerenciamento de usuários
- Exportação de dados
- Explorer de APIs externas
- **Stack**: React 19, Vite, **shadcn/ui**, Tailwind CSS, Recharts, React Router

---

## 🛠️ Tecnologias

### Backend
- **NestJS** - Framework Node.js progressivo
- **MongoDB** - Banco de dados NoSQL
- **Mongoose** - ODM para MongoDB
- **Passport JWT** - Autenticação
- **Bcrypt** - Hash de senhas
- **ExcelJS** - Geração de planilhas
- **json2csv** - Exportação CSV

### Frontend
- **React 19** - Biblioteca UI
- **Vite** - Build tool
- **TypeScript** - Tipagem estática
- **shadcn/ui** - Componentes UI acessíveis e customizáveis
- **Tailwind CSS** - Framework CSS
- **Recharts** - Biblioteca de gráficos
- **React Router** - Roteamento
- **Axios** - Cliente HTTP
- **Lucide React** - Ícones

### Worker & Producer
- **Go** - Linguagem de alto desempenho
- **Python 3.11** - Scripting e automação
- **RabbitMQ** - Message broker
- **Pika** - Cliente RabbitMQ para Python

### DevOps
- **Docker** - Containerização
- **Docker Compose** - Orquestração
- **Nginx** - Servidor web (frontend)
- **ESLint** - Linting
- **Prettier** - Formatação de código

---

## ✨ Funcionalidades

### Dashboard
- 📊 **Visualização de Dados**: Gráficos interativos de temperatura e precipitação
- 📈 **Insights Automáticos**: Análise inteligente de tendências climáticas
- 📥 **Exportação**: Download de dados em CSV ou XLSX
- 🌍 **Clima em Tempo Real**: Consulta de clima por cidade
- ⚽ **Explorer de Dados**: Integração com API de futebol

### Autenticação
- 🔐 **Login/Registro**: Sistema completo de autenticação
- 🔑 **JWT**: Tokens seguros para sessões
- 👥 **Gerenciamento de Usuários**: CRUD completo (admin)

### APIs Externas
- 🌤️ **Open-Meteo**: Dados meteorológicos gratuitos
- ⚽ **API-Football**: Dados de times e estádios
- 🔄 **Extensível**: Fácil adicionar novas integrações

---

## 🚀 Instalação e Execução

### Pré-requisitos

- **Docker** (versão 20.10 ou superior)
- **Docker Compose** (versão 2.0 ou superior)
- **Git** (para clonar o repositório)

### Execução com Docker Compose (Padrão)

1. **Clone o repositório**
   ```bash
   git clone <repository-url>
   cd Teste-Gd
   ```

2. **Configure as variáveis de ambiente** (opcional)
   
   O arquivo `.env` já está configurado com valores padrão:
   ```env
   MONGODB_URI=mongodb://mongodb:27017/weather_app
   MONGODB_DATABASE=weather_app
   BACKEND_PORT=3000
   FRONTEND_PORT=5173
   ```

3. **Inicie todos os serviços**
  {A versão mais recente do docker-compose utiliza o comando "docker compose up -d"}
  
   ```bash
   docker-compose up -d
   ```

4. **Aguarde a inicialização**
   ```bash
   docker-compose logs -f
   ```

5. **Acesse as aplicações**
   - 🌐 **Frontend**: http://localhost:5173
   - 🔧 **Backend API**: http://localhost:3000
   - 🐰 **RabbitMQ Management**: http://localhost:15673 (guest/guest)
   - 🍃 **MongoDB**: localhost:27017
   - **Usuário Padrão**: email:admin@exemple.com - Senha:12345

### Comandos Úteis

```bash
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f go-worker
docker-compose logs -f producer
docker-compose logs -f mongodb
docker-compose logs -f rabbitmq

# Parar todos os serviços
docker-compose down

# Parar e remover volumes (apaga dados do MongoDB)
docker-compose down -v

# Reconstruir as imagens
docker-compose build

# Reconstruir e reiniciar
docker-compose up -d --build

# Executar comando em um container
docker-compose exec backend sh
docker-compose exec mongodb mongosh

# Ver status dos containers
docker-compose ps

# Ver uso de recursos
docker stats
```

---

## 💻 Desenvolvimento Local

Para desenvolvimento sem Docker:

### Backend (NestJS)

```bash
cd backend
npm install
npm run start:dev
```

**Variáveis de ambiente** (criar `.env` no diretório `backend/`):
```env
MONGODB_URI=mongodb://localhost:27017/weather_app
PORT=3000
JWT_SECRET=your-secret-key
```

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

**Variáveis de ambiente** (criar `.env` no diretório `frontend/`):
```env
VITE_API_URL=http://localhost:3000
```

### Go Worker

```bash
cd go-worker
go mod download
go run main.go
```

**Variáveis de ambiente**:
```env
RABBITMQ_URL=amqp://guest:guest@localhost:5672/
NESTJS_URL=http://localhost:3000/api/weather/logs
```

### Python Producer

```bash
cd Data
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# ou
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
python main.py
```

**Variáveis de ambiente**:
```env
RABBITMQ_URL=amqp://guest:guest@localhost:5672/
```

### MongoDB Local

```bash
# Instalar MongoDB Community Edition
# https://www.mongodb.com/docs/manual/installation/

# Iniciar MongoDB
mongod --dbpath ./Data/mongodb
```

### RabbitMQ Local

```bash
# Usando Docker
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management

# Ou instalar localmente
# https://www.rabbitmq.com/download.html
```

---
## 📁 Estrutura do Projeto

```
Teste-Gd/
├── backend/                    # NestJS Backend API
│   ├── src/
│   │   ├── auth/              # Módulo de autenticação
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   └── dto/
│   │   ├── users/             # Módulo de usuários
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── schemas/user.schema.ts
│   │   │   └── dto/
│   │   ├── weather/           # Módulo de dados meteorológicos
│   │   │   ├── weather.controller.ts
│   │   │   ├── weather.service.ts
│   │   │   ├── schemas/weather-log.schema.ts
│   │   │   └── dto/
│   │   ├── external/          # Integração com APIs externas
│   │   │   ├── external.controller.ts
│   │   │   └── external.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/                  # Testes 
│   ├── Dockerfile
│   ├── railway.json
│   ├── package.json
│   ├── tsconfig.json
│   └── eslint.config.mjs
│
├── frontend/                   # React Frontend
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── UserManagement.tsx
│   │   │   ├── SoccerExplorer.tsx
│   │   │   └── ...
│   │   ├── services/          # Serviços API
│   │   │   └── api.ts
│   │   ├── lib/               # Utilitários
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── railway.json
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── eslint.config.js
│
├── go-worker/                  # Go Worker (Consumer)
│   ├── config/                # Configurações
│   ├── consumer/              # Consumidor RabbitMQ
│   ├── processor/             # Processamento de dados
│   ├── sender/                # Envio para NestJS
│   ├── main.go
│   ├── go.mod
│   ├── Dockerfile
│   └── railway.json
│
├── Data/                       # Python Producer
│   ├── main.py                # Script principal
│   ├── search.py              # Busca de dados climáticos
│   ├── insights.py            # Geração de insights
│   ├── rabbitmq.py            # Cliente RabbitMQ
│   ├── config.py              # Configurações
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── railway.json
│   └── mongodb/               # Volume MongoDB (local)
│
├── docker-compose.yml          # Orquestração Docker
├── .env                        # Variáveis de ambiente
├── README.md                   # Este arquivo

```

---

## 🌐 Variáveis de Ambiente

### Global (`.env` na raiz)

| Variável | Descrição | Valor Padrão |
|----------|-----------|--------------|
| `MONGODB_URI` | String de conexão MongoDB | `mongodb://mongodb:27017/weather_app` |
| `MONGODB_DATABASE` | Nome do banco de dados | `weather_app` |
| `BACKEND_PORT` | Porta do backend | `3000` |
| `FRONTEND_PORT` | Porta do frontend | `5173` |

### Backend

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `MONGODB_URI` | String de conexão MongoDB | Sim |
| `PORT` | Porta do servidor | Não (padrão: 3000) |
| `JWT_SECRET` | Chave secreta JWT | Sim (produção) |
| `NODE_ENV` | Ambiente (development/production) | Não |

### Frontend

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `VITE_API_URL` | URL da API backend | Sim |

### Go Worker

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `RABBITMQ_URL` | URL do RabbitMQ | Sim |
| `NESTJS_URL` | URL do endpoint NestJS | Sim |

### Python Producer

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `RABBITMQ_URL` | URL do RabbitMQ | Sim |

---

## 🔌 API Endpoints

### Autenticação

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "user",
  "email": "user@example.com",
  "password": "password123"
}
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Usuários

```http
GET /api/users
Authorization: Bearer <token>
```

```http
GET /api/users/:id
Authorization: Bearer <token>
```

```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "newname",
  "email": "newemail@example.com"
}
```

```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

### Weather Logs

```http
GET /api/weather/logs
Authorization: Bearer <token>

Response:
[
  {
    "_id": "...",
    "temperature": 25.5,
    "rain": 0.0,
    "humidity": 65,
    "source": "Open-Meteo",
    "createdAt": "2025-12-01T10:00:00.000Z"
  }
]
```

```http
POST /api/weather/logs
Authorization: Bearer <token>
Content-Type: application/json

{
  "temperature": 25.5,
  "rain": 0.0,
  "humidity": 65,
  "source": "Open-Meteo"
}
```

```http
GET /api/weather/insights
Authorization: Bearer <token>

Response:
{
  "averageTemperature": 24.8,
  "totalRain": 12.5,
  "totalLogs": 150,
  "analysis": "Clima agradável e moderado...",
  "recommendation": "Condições climáticas favoráveis..."
}
```

```http
GET /api/weather/export/csv
Authorization: Bearer <token>

Response: CSV file download
```

```http
GET /api/weather/export/xlsx
Authorization: Bearer <token>

Response: Excel file download
```

```http
GET /api/weather/current/:city
Authorization: Bearer <token>

Response:
{
  "city": "São Paulo",
  "state": "São Paulo",
  "current": {
    "temperature_2m": 25.5,
    "relative_humidity_2m": 65,
    "precipitation": 0.0,
    ...
  }
}
```

### External APIs

```http
GET /api/external/teams
Authorization: Bearer <token>

Response:
[
  {
    "id": 1,
    "name": "Manchester United",
    "city": "Manchester",
    "stadium": "Old Trafford"
  }
]
```

---

## 🐛 Erros no Docker

### Container não inicia

```bash
# Verifique os logs
docker-compose logs <service-name>

# Reconstrua a imagem
docker-compose build <service-name>
docker-compose up -d <service-name>
```

### Porta já em uso

Edite o arquivo `.env`:
```env
BACKEND_PORT=3001
FRONTEND_PORT=5174
```

Depois reinicie:
```bash
docker-compose down
docker-compose up -d
```

### Problemas de conexão com MongoDB

```bash
# Verifique se o MongoDB está rodando
docker-compose ps mongodb

# Veja os logs
docker-compose logs mongodb

# Teste a conexão
docker-compose exec mongodb mongosh
```

### Frontend não carrega dados

1. Verifique se o backend está rodando:
   ```bash
   curl http://localhost:3000
   ```

2. Verifique as variáveis de ambiente do frontend:
   ```bash
   docker-compose exec frontend env | grep VITE
   ```

3. Reconstrua o frontend:
   ```bash
   docker-compose build frontend
   docker-compose up -d frontend
   ```

### RabbitMQ não conecta

```bash
# Verifique se o RabbitMQ está rodando
docker-compose ps rabbitmq

# Acesse o management UI
open http://localhost:15673

# Veja as filas
docker-compose exec rabbitmq rabbitmqctl list_queues
```

### Go Worker não processa mensagens

```bash
# Verifique os logs
docker-compose logs go-worker

# Verifique as variáveis de ambiente
docker-compose exec go-worker env
```

### Python Producer não envia dados

```bash
# Verifique os logs
docker-compose logs producer

# Execute manualmente para debug
docker-compose exec producer python main.py
```

### Limpar tudo e recomeçar

```bash
# Para e remove todos os containers, volumes e redes
docker-compose down -v

# Remove imagens antigas
docker-compose rm -f

# Reconstrói tudo
docker-compose build --no-cache

# Inicia novamente
docker-compose up -d
```

---

## 📊 Monitoramento e Logs

### Ver logs em tempo real

```bash
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f backend

# Últimas 100 linhas
docker-compose logs --tail=100 backend
```

### Health Checks

O Docker Compose inclui health checks para garantir que os serviços estejam funcionando:

- **MongoDB**: Verifica conexão via `mongosh`
- **Backend**: Verifica endpoint HTTP na porta 3000

```bash
# Ver status de saúde
docker-compose ps
```

### Persistência de Dados

Os dados do MongoDB são armazenados em `./Data/mongodb`. Para fazer backup:

```bash
# Backup
docker-compose exec mongodb mongodump --out=/data/db/backup

# Restaurar
docker-compose exec mongodb mongorestore /data/db/backup
```

---

## 🧪 Testes

### Backend

```bash
cd backend

# Testes unitários
npm run test

# Testes com coverage
npm run test:cov

# Testes E2E
npm run test:e2e

# Testes em watch mode
npm run test:watch
```

### Frontend

```bash
cd frontend

# Lint
npm run lint

# Type check
npm run build
```

---
 
## 👤 Autor

- **Desenvolvedor** - [Carlos Eduardo ]

---
