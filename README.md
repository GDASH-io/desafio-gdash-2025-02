# 🌦️ Weather Dashboard - Projeto Full Stack

## Descrição do Projeto

Este é um sistema completo de monitoramento climático que coleta dados reais de clima, processa insights de IA e exibe um dashboard moderno para visualização. O projeto integra várias tecnologias e serviços:

- **Frontend**: React + Vite + Shadcn/UI (componentes modernos e responsivos)
- **Backend**: NestJS (API REST para autenticação e dados climáticos)
- **Python Collector**: coleta dados de APIs de clima e envia para o backend/MongoDB
- **Go Worker**: processa dados de forma assíncrona, cálculos ou tarefas de background
- **MongoDB**: armazena registros de clima e usuários
- **IA**: LM Studio (local ou remoto) gera insights com base nos dados coletados

### O sistema exibe:

- Cards principais: temperatura, umidade, vento, condição
- Gráficos de histórico climático
- Tabela de registros históricos
- Insights de IA: alertas e recomendações baseadas no clima

## Arquitetura do Projeto

```
project-root/
│
├─ backend/           # NestJS API
│  ├─ src/
│  └─ .env
├─ frontend/          # Vite + React + Shadcn/UI
├─ python-collector/  # Coletor de dados climáticos
├─ go-worker/         # Processamento assíncrono
├─ docker-compose.yml # Orquestração de containers
└─ README.md
```

## Pré-requisitos

- Docker & Docker Compose instalado
- Node.js (para rodar localmente sem Docker)
- Acesso à rede local se for usar LM Studio

## Configuração de Variáveis de Ambiente

### Backend (`backend/.env`)

```env
MONGO_URI=mongodb://admin:admin@mongodb:27017/weather?authSource=admin
LMSTUDIO_URL=http://host.docker.internal:1234/v1/chat/completions
MODEL=local-model
JWT_SECRET=89bc27507d15d2e76ba422d026d606646ad1f0513817a2ecad1536f226d5fa72

DEFAULT_NAME=admin
DEFAULT_EMAIL=admin@example.com
DEFAULT_PASSWORD=123456
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000
```

### Go Worker & Python Collector

```env
BACKEND_URL=http://backend:3000
MONGO_URI=mongodb://admin:admin@mongodb:27017/weather?authSource=admin
```

> ⚠️ **Atenção**: Dentro do Docker, `mongodb` é o hostname do serviço MongoDB, não `localhost`.

## Rodando o Projeto com Docker

1. **Clone o projeto:**

```bash
git clone <repo-url>
cd project-root
```

2. **Build e start de todos os serviços:**

```bash
docker-compose up --build
```

3. **O acesso fica:**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - MongoDB (GUI externa, opcional): mongodb://localhost:27017

## Estrutura dos Serviços

### Backend (NestJS)

- **Porta**: `3000`
- **Rotas principais:**
  - `POST /api/users/sign-up`
  - `POST /api/users/sign-in`
  - `GET /api/weather` → retorna registros históricos
  - `GET /api/insights/:city` → retorna insights de IA

### Frontend (Vite + React)

- Dashboard completo com cards, gráficos e tabela
- Proteção de rotas via TanStack Router
- Consome API do backend para autenticação e dados climáticos

### Python Collector

- Coleta dados climáticos periodicamente de APIs externas
- Salva registros no MongoDB via backend

### Go Worker

- Processa dados em background
- Pode gerar estatísticas ou cálculos adicionais

## Notas Importantes

- A primeira vez que iniciar, use o usuário padrão do backend:

```
Email: admin@example.com
Senha: 123456
```

- LM Studio deve estar acessível pelo container (use `host.docker.internal` para acesso local)
- MongoDB é persistido em volume `mongo-data` do Docker, garantindo que dados não sejam perdidos

## Rodando Localmente (Opcional)

1. **Backend:**

```bash
cd backend
pnpm install
pnpm run start:dev
```

2. **Frontend:**

```bash
cd frontend
pnpm install
pnpm run dev
```

3. **MongoDB**: rodar localmente ou via Docker

## Tecnologias Usadas

- React 18 + Vite + Shadcn/UI
- NestJS + TypeScript
- MongoDB
- Python 3
- Go
- TanStack Router
- Recharts

---

**Desenvolvido com ☕ e código**
