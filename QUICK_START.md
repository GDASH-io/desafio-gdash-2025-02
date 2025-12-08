# GDASH 2025/02 - Guia de Início Rápido

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Como Rodar Tudo via Docker Compose](#como-rodar-tudo-via-docker-compose)
- [Como Rodar o Serviço Python (Collector)](#como-rodar-o-serviço-python-collector)
- [Como Rodar o Worker Go](#como-rodar-o-worker-go)
- [URLs Principais](#urls-principais)
- [Usuário Padrão](#usuário-padrão)
- [Arquitetura do Sistema](#arquitetura-do-sistema)

---

## 📖 Sobre o Projeto

> 🎥 **[Assista ao vídeo explicativo do projeto no YouTube](https://www.youtube.com/watch?v=LFpGmmz5BjI)**

Sistema completo de monitoramento meteorológico com as seguintes funcionalidades:

- **Coleta automática de dados climáticos** via API Open-Meteo
- **Processamento assíncrono** com filas RabbitMQ
- **Dashboard interativo** com visualizações e gráficos
- **Insights gerados por IA** (Google Gemini)
- **Gestão de usuários** com autenticação JWT
- **Exportação de dados** em CSV/XLSX
- **Integração com API pública** (PokéAPI)

### Stack Tecnológica

- **Frontend**: React + Vite + TypeScript + Tailwind + shadcn/ui
- **Backend**: NestJS + TypeScript + MongoDB + Swagger
- **Collector**: Python 3.10 + Schedule + Requests
- **Worker**: Go 1.23 + RabbitMQ Consumer
- **Infraestrutura**: Docker Compose + MongoDB + RabbitMQ

---

## 🚀 Como Rodar Tudo via Docker Compose

### Pré-requisitos

- [Docker](https://www.docker.com/get-started) instalado
- [Docker Compose](https://docs.docker.com/compose/install/) instalado

### Passo a Passo

#### 1. Configure as Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# MongoDB
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=gdash_secret
MONGO_PORT=27017
MONGO_HOST=mongo
MONGO_DB=gdash

# RabbitMQ
RABBITMQ_DEFAULT_USER=admin
RABBITMQ_DEFAULT_PASS=gdash_secret
RABBITMQ_PORT=5672
RABBITMQ_UI_PORT=15672
RABBITMQ_HOST=rabbitmq
QUEUE_NAME=weather_data

# Localização (use sua cidade)
CITY_LAT=-23.5505
CITY_LON=-46.6333
CITY_NAME=São Paulo

# Backend API
API_PORT=3000
API_URL_PUBLIC=http://localhost:3000
API_URL_INTERNAL=http://backend:3000

# Frontend
FRONTEND_PORT=5173
FRONTEND_ORIGIN=http://localhost:5173

# Autenticação
DEFAULT_ADMIN_EMAIL=admin@gdash.com
DEFAULT_ADMIN_PASS=123456
JWT_SECRET=seu_secret_jwt_aqui

# IA (opcional - obtenha em https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=sua_chave_gemini_aqui
```

> **⚠️ Importante**: Preencha `CITY_LAT`, `CITY_LON` e `CITY_NAME` com as coordenadas da sua cidade. Para obter as coordenadas, acesse [LatLong.net](https://www.latlong.net/).

#### 2. Inicie todos os serviços

```bash
docker-compose up -d
```

Este comando irá:

- Baixar as imagens necessárias
- Construir os containers dos serviços (collector, worker, backend, frontend)
- Iniciar MongoDB e RabbitMQ
- Configurar a rede entre os serviços

#### 3. Acompanhe os logs (opcional)

Para ver os logs de todos os serviços:

```bash
docker-compose logs -f
```

Para logs de um serviço específico:

```bash
docker-compose logs -f backend
docker-compose logs -f collector
docker-compose logs -f worker
docker-compose logs -f frontend
```

#### 4. Verificar status dos containers

```bash
docker-compose ps
```

#### 5. Parar os serviços

```bash
docker-compose down
```

Para remover volumes (dados do MongoDB):

```bash
docker-compose down -v
```

---

## 🐍 Como Rodar o Serviço Python (Collector)

O **Collector** é responsável por coletar dados meteorológicos periodicamente e enviá-los para a fila RabbitMQ.

### Rodando com Docker (Recomendado)

```bash
docker-compose up -d collector
```

### Rodando Localmente (Desenvolvimento)

#### 1. Instale as dependências

```bash
cd collector
pip install -r requirements.txt
```

#### 2. Configure as variáveis de ambiente

Crie um arquivo `.env` no diretório `collector/` ou exporte as variáveis:

```bash
export RABBITMQ_URL=amqp://admin:gdash_secret@localhost:5672/
export QUEUE_NAME=weather_data
export CITY_LAT=-23.5505
export CITY_LON=-46.6333
export CITY_NAME="São Paulo"
```

#### 3. Execute o collector

```bash
python main.py
```

### Como Funciona

- O collector faz chamadas à API Open-Meteo a cada **2 minutos** (configurável em `main.py`)
- Os dados são normalizados e enviados para a fila `weather_data` no RabbitMQ
- Logs são exibidos no console indicando sucesso/falha das operações

### Estrutura do Projeto Python

```
collector/
├── main.py                 # Ponto de entrada e agendamento
├── requirements.txt        # Dependências Python
├── Dockerfile             # Configuração Docker
├── config/
│   └── settings.py        # Configurações e variáveis de ambiente
├── services/
│   └── weather_api.py     # Cliente da API Open-Meteo
└── infra/
    └── messaging.py       # Cliente RabbitMQ
```

### Testes

```bash
cd collector
pytest tests/ -v
```

---

## 🐹 Como Rodar o Worker Go

O **Worker** consome mensagens da fila RabbitMQ e as processa, enviando para a API backend.

### Rodando com Docker (Recomendado)

```bash
docker-compose up -d worker
```

### Rodando Localmente (Desenvolvimento)

#### 1. Instale as dependências

```bash
cd worker
go mod tidy
```

#### 2. Configure as variáveis de ambiente

```bash
export RABBITMQ_URL=amqp://admin:gdash_secret@localhost:5672/
export QUEUE_NAME=weather_data
export API_URL=http://localhost:3000
```

#### 3. Execute o worker

```bash
go run cmd/main.go
```

### Como Funciona

- O worker estabelece conexão com RabbitMQ
- Consome mensagens da fila `weather_data`
- Processa e valida os dados recebidos
- Envia via HTTP POST para o endpoint da API (`/api/weather`)
- Implementa retry automático em caso de falhas

### Estrutura do Projeto Go

```
worker/
├── cmd/
│   └── main.go            # Ponto de entrada
├── internal/
│   ├── config/            # Configurações
│   ├── domain/            # Modelos de dados
│   └── infra/             # RabbitMQ consumer e HTTP client
├── go.mod                 # Dependências Go
└── Dockerfile            # Configuração Docker
```

---

## 🔗 URLs Principais

Após iniciar os serviços com Docker Compose, acesse:

| Serviço                 | URL                            | Descrição                                          |
| ----------------------- | ------------------------------ | -------------------------------------------------- |
| **Frontend**            | http://localhost:5173          | Dashboard principal (refresh para ver novos dados) |
| **Backend API**         | http://localhost:3000/api      | API REST do sistema                                |
| **Swagger/Docs**        | http://localhost:3000/api/docs | Documentação interativa da API                     |
| **RabbitMQ Management** | http://localhost:15672         | Interface de gerenciamento do RabbitMQ             |
| **MongoDB**             | mongodb://localhost:27017      | Banco de dados (use MongoDB Compass)               |

### Endpoints Principais da API

#### Autenticação

- `POST /api/auth/login` - Login de usuário
- `POST /api/auth/register` - Registro de novo usuário

#### Usuários

- `GET /api/users` - Listar usuários (requer autenticação)
- `GET /api/users/:id` - Obter usuário específico
- `PUT /api/users/:id` - Atualizar usuário
- `DELETE /api/users/:id` - Deletar usuário

#### Dados Meteorológicos

- `GET /api/weather` - Listar dados meteorológicos
- `GET /api/weather/insights` - Obter insights gerados por IA
- `GET /api/weather/export/csv` - Exportar dados em CSV
- `GET /api/weather/export/xlsx` - Exportar dados em XLSX

#### Pokémon (Exemplo de API Externa)

- `GET /api/pokemon` - Listar pokémons (com paginação)
- `GET /api/pokemon/:id` - Obter detalhes de um pokémon

> Para detalhes completos de todos os endpoints, parâmetros e exemplos, acesse a documentação Swagger em http://localhost:3000/api/docs

---

## 👤 Usuário Padrão

Um usuário administrador é criado automaticamente na primeira inicialização do sistema.

### Credenciais de Acesso

- **Email**: `admin@gdash.com`
- **Senha**: `123456`

> **⚠️ Segurança**: Altere a senha padrão após o primeiro login! Você pode modificar as credenciais iniciais através das variáveis `DEFAULT_ADMIN_EMAIL` e `DEFAULT_ADMIN_PASS` no arquivo `.env`.

### Como Fazer Login

1. Acesse http://localhost:5173
2. Clique em "Login" ou "Entrar"
3. Insira as credenciais acima
4. Você será redirecionado para o dashboard

---

## 🏗️ Arquitetura do Sistema

### Fluxo de Dados

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐      ┌──────────┐
│  Open-Meteo │ ───> │   Collector  │ ───> │  RabbitMQ   │ ───> │  Worker  │
│     API     │      │   (Python)   │      │   (Queue)   │      │   (Go)   │
└─────────────┘      └──────────────┘      └─────────────┘      └────┬─────┘
                                                                       │
                                                                       ▼
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   Frontend  │ <──> │   Backend    │ <──> │   MongoDB   │
│   (React)   │      │  (NestJS)    │      │             │
└─────────────┘      └──────────────┘      └─────────────┘
```

### Componentes

- **collector**: Serviço Python que consome dados de clima de uma API externa e publica mensagens em uma fila RabbitMQ a cada 2 minutos
- **worker**: Serviço Go que consome mensagens da fila, processa e envia para a API backend
- **backend**: API NestJS que expõe endpoints REST para consulta dos dados, autenticação e gerenciamento de usuários
- **frontend**: Dashboard em React/Vite para visualização de dados, insights e gestão (requer refresh manual para ver novos dados)
- **mongo**: Banco de dados NoSQL para persistência dos dados
- **rabbitmq**: Message broker para comunicação assíncrona entre serviços

---

## 📝 Notas Adicionais

### Acesso ao RabbitMQ Management

Para acessar a interface de gerenciamento do RabbitMQ:

1. Acesse http://localhost:15672
2. Usuário: `admin`
3. Senha: `gdash_secret`

### Conexão ao MongoDB

Para conectar ao MongoDB usando MongoDB Compass ou outra ferramenta:

```
mongodb://admin:gdash_secret@localhost:27017/gdash?authSource=admin
```

### Desenvolvimento Local

Se você deseja desenvolver os serviços individualmente sem Docker:

1. **Backend**:

   ```bash
   cd backend
   npm install
   npm run start:dev
   ```

2. **Frontend**:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Collector**: Ver seção [Como Rodar o Serviço Python](#🐍-como-rodar-o-serviço-python-collector)

4. **Worker**: Ver seção [Como Rodar o Worker Go](#🐹-como-rodar-o-worker-go)

> **Nota**: Certifique-se de que MongoDB e RabbitMQ estejam rodando (via Docker ou instalação local)

---

## 🧪 Testes

### Backend (E2E e Unit)

```bash
cd backend
npm run test:e2e
npm run test:unit
```

### Frontend (Cypress)

```bash
cd frontend
npm run cypress:open
```

### Collector (Python)

```bash
cd collector
pytest tests/ -v
```

---

## 🐛 Troubleshooting

### Containers não iniciam

```bash
docker-compose down -v
docker-compose up -d --build
```

### Erro de conexão com MongoDB

Verifique se o container do MongoDB está rodando:

```bash
docker-compose ps mongo
```

### RabbitMQ não conecta

Aguarde alguns segundos após iniciar os containers. O RabbitMQ possui um healthcheck que garante que esteja pronto antes de iniciar collector e worker.

### Frontend não carrega dados

1. Verifique se o backend está rodando em http://localhost:3000
2. Confirme que as variáveis `VITE_API_URL` estão corretas
3. Verifique o console do navegador para erros CORS

---

**Desenvolvido para o Desafio GDASH 2025/02** 🚀
