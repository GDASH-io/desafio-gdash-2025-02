# GDASH - Sistema de Monitoramento Climático

Sistema full-stack para coleta, processamento e visualização de dados climáticos com insights de IA.

## 🏗️ Arquitetura

O sistema é composto por:

- **Collector (Python)**: Coleta dados climáticos do OpenWeather a cada 2 minutos e envia para RabbitMQ
- **Worker (Go)**: Consome mensagens do RabbitMQ e envia para a API NestJS
- **Backend (NestJS)**: API REST com MongoDB para armazenar e processar dados
- **Frontend (React + Vite)**: Interface web com dashboard, CRUD de usuários e integração com API pública

## 🚀 Como Executar

### Pré-requisitos

- Docker e Docker Compose instalados
- Chave da API OpenWeather (obtenha em https://openweathermap.org/api)

### Passos

1. Clone o repositório:
```bash
git clone <repo-url>
cd gdash
```

2. Crie um arquivo `.env` baseado no `.env.example`:
```bash
cp .env.example .env
```

3. Adicione sua chave da API OpenWeather no arquivo `.env`:
```
OPEN_WEATHER_MAP_API_KEY=sua_chave_aqui
```

4. Execute todos os serviços com Docker Compose:
```bash
docker-compose up --build
```

5. Aguarde alguns minutos para os serviços iniciarem e começarem a coletar dados.

**Nota**: O collector aguarda o RabbitMQ estar pronto antes de conectar. O worker aguarda tanto o RabbitMQ quanto o backend estarem prontos.

## 📍 URLs Principais

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3003
- **Swagger Documentation**: http://localhost:3003/api
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)
- **MongoDB**: localhost:27017

## 🔐 Credenciais Padrão

- **Email**: admin@example.com
- **Senha**: 123456

## 📦 Estrutura do Projeto

```
gdash/
├── backend/          # API NestJS
├── frontend/         # Aplicação React
├── worker/           # Worker Go
├── collector/        # Script Python
├── docker-compose.yml
└── README.md
```

## 🛠️ Executando Serviços Individualmente

### Backend (NestJS)

```bash
cd backend
npm install
npm run start:dev
```

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

### Worker (Go)

```bash
cd worker
go mod download
go run worker.go
```

### Collector (Python)

```bash
cd collector
pip install -r requirements.txt
python get-weather-data.py
```

## 📋 Funcionalidades

### Backend

- ✅ CRUD de usuários com autenticação JWT
- ✅ Endpoints para dados climáticos (listar, exportar CSV/XLSX)
- ✅ Geração de insights de IA baseados em dados históricos
- ✅ Integração com PokéAPI (opcional)
- ✅ Swagger documentation

### Frontend

- ✅ Dashboard de clima com gráficos e métricas
- ✅ Visualização de insights de IA
- ✅ CRUD de usuários
- ✅ Exportação de dados (CSV/XLSX)
- ✅ Página de exploração de Pokémons
- ✅ Autenticação e rotas protegidas

## 🔄 Fluxo de Dados

1. **Python Collector** → Coleta dados do OpenWeather a cada 2 minutos → Envia para RabbitMQ (fila `weather_data`)
2. **Go Worker** → Consome mensagens do RabbitMQ → Envia para API NestJS (porta interna 3000)
3. **NestJS API** → Armazena no MongoDB → Processa insights de IA
4. **React Frontend** → Consome API (porta 3003) → Exibe dados e insights no dashboard

### Nota sobre Portas

- **Porta 3003**: Porta exposta do backend para acesso externo (host)
- **Porta 3000**: Porta interna do backend para comunicação entre containers Docker
- Os serviços dentro do Docker se comunicam pela porta interna (3000)
- O frontend e acesso externo usam a porta exposta (3003)

## 🧪 Testando

### Testar o fluxo completo:

1. Inicie todos os serviços: `docker-compose up`
2. Aguarde ~2 minutos para o collector enviar dados
3. Acesse o frontend: http://localhost:5173
4. Faça login com as credenciais padrão
5. Visualize o dashboard com os dados coletados

### Verificar RabbitMQ:

1. Acesse http://localhost:15672
2. Login: admin/admin
3. Vá em "Queues" e verifique a fila "weather_data"

## 📝 Variáveis de Ambiente

Consulte o arquivo `.env.example` para todas as variáveis disponíveis.

### Variáveis Importantes:

- `OPEN_WEATHER_MAP_API_KEY`: Chave da API OpenWeather (obrigatória)
- `LATITUDE` / `LONGITUDE`: Coordenadas para coleta de dados (padrão: -27.55, -48.63)
- `COLLECTION_INTERVAL`: Intervalo de coleta em segundos (padrão: 120 = 2 minutos)

### Comunicação entre Containers:

- Todos os serviços estão na mesma rede Docker criada automaticamente
- Serviços se comunicam pelo nome do serviço (ex: `backend`, `rabbitmq`, `mongodb`)
- Use portas internas para comunicação entre containers
- Use portas expostas apenas para acesso externo (navegador, etc.)

## 🐛 Troubleshooting

### MongoDB não conecta:
- Verifique se o serviço está rodando: `docker-compose ps`
- Verifique os logs: `docker-compose logs mongodb`
- Aguarde o healthcheck completar antes de iniciar serviços dependentes

### RabbitMQ não recebe mensagens:
- Verifique se o collector está rodando: `docker-compose logs collector`
- Verifique a fila no RabbitMQ Management: http://localhost:15672
- O collector aguarda o RabbitMQ estar saudável antes de conectar (healthcheck)
- Verifique se a variável `RABBITMQ_HOST` está configurada corretamente

### Worker não envia dados para API:
- Verifique os logs: `docker-compose logs worker`
- Confirme que a variável `API_URL` está usando a porta interna (3000): `http://backend:3000/api/weather/logs`
- **Importante**: Dentro do Docker, use a porta interna (3000), não a exposta (3003)

### Frontend não carrega dados:
- Verifique se o backend está rodando: `docker-compose logs backend`
- Verifique a URL da API no `.env` do frontend: `VITE_API_URL=http://localhost:3003`
- O frontend usa a porta exposta (3003) para acessar do navegador

### Collector não conecta ao RabbitMQ:
- Verifique os logs: `docker-compose logs collector`
- O collector tem retry automático (10 tentativas com 5s de intervalo)
- Verifique se o RabbitMQ está saudável: `docker-compose ps rabbitmq`

### Erro 401 na API OpenWeather:
- Verifique se a chave está no arquivo `.env`: `OPEN_WEATHER_MAP_API_KEY`
- Verifique os logs do collector para mensagens de erro detalhadas
- Confirme que a chave está sendo passada corretamente no docker-compose

## 📄 Licença

Este projeto foi desenvolvido para o desafio GDASH 2025/02.

