# 🌤️ Weather App - Sistema de Monitoramento Climático

Sistema completo de monitoramento climático em tempo real com microserviços, construído com **NestJS**, **React**, **Python**, **Go**, **RabbitMQ** e **MongoDB**.

---

# 📹 Vídeo

Link para apresentação em: https://youtu.be/Jjf5zctqr7A

---

## 🎯 Sobre o Projeto

O **Weather App** é uma aplicação fullstack que coleta, processa e exibe dados climáticos em tempo real da cidade de Niterói/RJ. O sistema utiliza microserviços para garantir escalabilidade e separação de responsabilidades.

### Fluxo de Dados:
```
Python Collector → RabbitMQ → Go Worker → NestJS API → MongoDB → React Frontend
```

1. **Python Collector** coleta dados da API Open-Meteo a cada 15 minutos
2. **RabbitMQ** gerencia a fila de mensagens
3. **Go Worker** processa as mensagens e envia para a API
4. **NestJS API** armazena no MongoDB e disponibiliza endpoints REST
5. **React Frontend** exibe dados em tempo real com gráficos e insights

---

## 🚀 Tecnologias

### Backend
- **NestJS** (TypeScript) - API REST com Clean Architecture + DDD
- **MongoDB** com Mongoose - Banco de dados NoSQL
- **RabbitMQ** - Message Broker
- **JWT** - Autenticação
- **Zod** - Validação de dados

### Frontend
- **React** com Vite
- **TypeScript**
- **Tailwind CSS** + **Shadcn/ui**
- **Recharts** - Gráficos
- **Zustand** - State Management
- **React Router** - Roteamento

### Microserviços
- **Python** - Coletor de dados climáticos
- **Go** - Worker para processar fila
- **Open-Meteo API** - Fonte de dados climáticos

### DevOps
- **Docker** + **Docker Compose**
- **Hot Reload** em desenvolvimento

---

## 🏗️ Arquitetura
```
┌─────────────────┐
│  React Frontend │
│   (Vite + TS)   │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────┐
│   NestJS API    │
│  Clean Arch+DDD │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌─────────┐
│MongoDB │ │RabbitMQ │
└────────┘ └────┬────┘
              ▲  │
              │  ▼
    ┌─────────┴──────────┐
    │                    │
┌───┴────┐        ┌──────┴───┐
│Python  │        │   Go     │
│Collector│       │  Worker  │
└────────┘        └──────────┘
    │
    ▼
┌─────────────┐
│ Open-Meteo  │
│     API     │
└─────────────┘
```

---

## ✅ Pré-requisitos

- **Docker** 20.10+
- **Docker Compose** 2.0+
- **Git**

---

## 🐳 Como Rodar com Docker Compose (RECOMENDADO)

### 1️⃣ Configure as variáveis de ambiente

**Backend (.env na raiz do backend/):**
```bash
# API
PORT=3003
NODE_ENV=development

# Database
MONGODB_URI=mongodb://admin:admin123@localhost:27017/weather-db?authSource=admin

# JWT
JWT_EXPIRES_IN=7d
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Credentials
DEFAULT_USER_PASSWORD=admin123
DEFAULT_USER_EMAIL=admin@weather.com
```

### 2️⃣ Suba todos os serviços
```bash
docker-compose up -d
```

### 3️⃣ Aguarde os serviços iniciarem

- **MongoDB**: ~10 segundos
- **RabbitMQ**: ~15 segundos
- **Frontend**: ~10 segundos
- **Backend**: ~30 segundos
- **Python Collector**: ~30 segundos
- **Go Worker**: Inicia processamento imediatamente

### 4️⃣ Acesse a aplicação

Abra o navegador em: **http://localhost:3000**

---

## 🔧 Como Rodar Serviços Individualmente

### Python Collector
```bash
cd python-collector
pip install -r requirements.txt
python collector.py
```

**Configuração:**
- Coleta dados a cada **5 minutos**
  - docker-compose.yml **COLLECTION_INTERVAL: 300**
- Envia para fila RabbitMQ: `weather_data`
- Localização: Niterói/RJ (Lat: -22.9068, Lon: -43.1729)

---

### Go Worker
```bash
cd go-worker
go mod download
go run main.go
```

**Configuração:**
- Consome fila: `weather_data`
- Processa e envia para API NestJS
- Retry automático em caso de falha

---

### NestJS API
```bash
cd backend
npm install
npm run start:dev
```

**Endpoints principais:**
- `POST /auth/login` - Autenticação
- `GET /weather/logs` - Listar logs climáticos
- `GET /weather/insights` - Insights de IA
- `GET /weather/export/csv` - Exportar CSV
- `GET /weather/export/xlsx` - Exportar XLSX
- `GET /users` - Listar usuários
- `PUT /users/:id` - Atualizar usuário

---

### React Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 URLs Principais

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **Frontend** | http://localhost:3000 | Interface React |
| **API REST** | http://localhost:3003 | Backend NestJS |
| **MongoDB** | http://localhost:8081 | Banco de dados |

---

## 🔐 Credenciais Padrão

### Acesso à Aplicação Web
```
Email: admin@weather.com
Senha: admin123
```

---

## ✨ Funcionalidades

### 🌡️ Dashboard Climático
- Temperatura, umidade, vento em tempo real
- Gráfico histórico (últimas 10 leituras)
- Auto-refresh a cada 15 segundos
- Insights de IA (média, tendências, alertas)
- Exportação CSV/XLSX

### 👤 Gerenciamento de Usuários
- Lista com paginação (20 por página)
- Editar perfil próprio
- Deletar conta com confirmação
- Autenticação JWT

### 🎮 Pokémon (API Pública)
- Listagem com paginação
- Integração com PokéAPI
- Demonstração de consumo de API externa

### 🎨 Interface
- Dark/Light mode (persistente)
- Sidebar fixa com navegação
- Design responsivo
- Cores Zinc padronizadas

---

## 📂 Estrutura do Projeto
```
weather-app/
├── backend/                # NestJS API
│   ├── src/
│       ├── domain/         # Entidades, Use Cases, Repositories
│       ├── infra/          # Controllers, Database, HTTP
│       └── core/           # Either, Errors
│   
├── frontend/               # React + Vite
│   ├── src/
│       ├── pages/          # Dashboard, Login, Users, etc
│       ├── components/     # UI Components
│       ├── services/       # API Services
│       └── store/          # Zustand State
│   
├── python-collector/       # Python Collector
│   ├── collector.py
│   ├── requirements.txt
│   └── Dockerfile
├── go-worker/              # Go Worker
│   ├── main.go
│   ├── go.mod
│   └── Dockerfile
└── docker-compose.yml      # Orquestração
```

---

## 🛠️ Comandos Úteis

### Docker Compose
```bash
# Iniciar serviços
docker-compose up -d

# Parar serviços
docker-compose down

# Rebuild
docker-compose build
```

---

## 🧪 Testando a Aplicação

1. ✅ Acesse http://localhost:3000
2. ✅ Faça login com as credenciais padrão
3. ✅ Aguarde 5 minutos para primeira coleta de dados
```bash
curl -X POST http://localhost:3003/weather/logs \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Niterói, RJ",
    "temperature": 25.5,
    "humidity": 70,
    "windSpeed": 10,
    "weatherCondition": "Ensolarado",
    "rainProbability": 20
  }'
```

---

## 📝 Licença

Este projeto está sob a licença MIT.

---
