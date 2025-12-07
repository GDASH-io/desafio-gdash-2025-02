# 🐳 Docker Setup - GDash

Este documento descreve como executar toda a aplicação GDash usando Docker e Docker Compose.

## 📋 Pré-requisitos

- Docker Engine 20.10+
- Docker Compose 2.0+

## 🚀 Início Rápido

1. **Clone o repositório** (se ainda não tiver):
```bash
cd desafio-gdash-2025-02
```

2. **Configure as variáveis de ambiente** (opcional):
```bash
cp .env.example .env
# Edite o .env conforme necessário
```

3. **Execute tudo com Docker Compose**:
```bash
docker-compose up -d
```

4. **Acesse as aplicações**:
   - Frontend: http://localhost
   - Backend API: http://localhost:3000/api
   - RabbitMQ Management: http://localhost:15672 (guest/guest)
   - MongoDB: localhost:27017

## 🏗️ Arquitetura

O docker-compose.yml orquestra os seguintes serviços:

1. **MongoDB** - Banco de dados
2. **RabbitMQ** - Message broker
3. **Producer (Python)** - Coleta dados de clima e envia para RabbitMQ
4. **Worker (Go)** - Consome mensagens do RabbitMQ e envia para o backend
5. **Backend (NestJS)** - API REST
6. **Frontend (React)** - Interface web

## 📝 Comandos Úteis

### Ver logs de todos os serviços
```bash
docker-compose logs -f
```

### Ver logs de um serviço específico
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f producer
docker-compose logs -f worker
```

### Parar todos os serviços
```bash
docker-compose down
```

### Parar e remover volumes (limpar dados)
```bash
docker-compose down -v
```

### Rebuild de um serviço específico
```bash
docker-compose build backend
docker-compose up -d backend
```

### Rebuild de todos os serviços
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Ver status dos serviços
```bash
docker-compose ps
```

### Executar comandos dentro de um container
```bash
# Backend
docker-compose exec backend sh

# MongoDB
docker-compose exec mongodb mongosh

# RabbitMQ
docker-compose exec rabbitmq rabbitmqctl status
```

## 🔧 Configuração

### Variáveis de Ambiente

As variáveis podem ser configuradas no arquivo `.env` na raiz do projeto:

- `RABBITMQ_USER` - Usuário do RabbitMQ (padrão: guest)
- `RABBITMQ_PASS` - Senha do RabbitMQ (padrão: guest)
- `QUEUE_NAME` - Nome da fila (padrão: weather_queue)
- `JWT_SECRET` - Chave secreta para JWT
- `JWT_EXPIRES_IN` - Tempo de expiração do token (padrão: 24h)
- `DEFAULT_USER_EMAIL` - Email do usuário padrão
- `DEFAULT_USER_PASSWORD` - Senha do usuário padrão

### Portas

- **80** - Frontend (Nginx)
- **3000** - Backend API
- **27017** - MongoDB
- **5672** - RabbitMQ AMQP
- **15672** - RabbitMQ Management UI

## 🐛 Troubleshooting

### Serviços não iniciam

Verifique os logs:
```bash
docker-compose logs
```

### Problemas de conexão

Certifique-se de que todos os serviços estão saudáveis:
```bash
docker-compose ps
```

### Rebuild completo

Se houver problemas, faça um rebuild completo:
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Limpar tudo e começar do zero

```bash
docker-compose down -v
docker system prune -a
docker-compose up -d --build
```

## 📊 Health Checks

Todos os serviços possuem health checks configurados:
- MongoDB: verifica conexão
- RabbitMQ: verifica status
- Backend: verifica endpoint `/api/weather/logs`

Os serviços dependentes aguardam os serviços base estarem saudáveis antes de iniciar.

## 🔐 Credenciais Padrão

- **RabbitMQ Management**: guest / guest
- **Backend Login**: admin@example.com / 123456 (configurável via .env)

## 📚 Estrutura dos Dockerfiles

- `producer_python/Dockerfile` - Python 3.10 slim
- `worker-Go/Dockerfile` - Multi-stage build com Go 1.18
- `app-gdash/backend/Dockerfile` - Multi-stage build com Node 20
- `app-gdash/frontend/Dockerfile` - Multi-stage build com Node 20 + Nginx

