# Relatório de Clima

Sistema completo de monitoramento, análise e insights de clima, composto por:

- **API (NestJS)**: Backend principal com autenticação JWT, cadastro de usuários, armazenamento de dados em mongoDB, exportação (CSV/XLSX), integração com API externa (EldenRingAPI) e com Gemini para gerar insights em IA.
- **Frontend (React + Vite + Tailwind + shadcn/ui)**: Painel web para visualização dos dados de clima, gráficos, gerenciamento de usuário, consumir insights de IA e explorar dados da API externa.
- **Collector (Python)**: Serviço de coleta periódica de dados climáticos a partir da API do **Open-Meteo**, publicando mensagens em uma fila RabbitMQ.
- **Worker (Go)**: Serviço que consome a fila RabbitMQ e envia os dados para a API NestJS.

Detalhes de implementação específicos de cada serviço estão nos respectivos READMEs dentro de cada pasta (`api-nest`, `frontend-react`, `collector-py`, `worker-go`).

---

## 1. Como rodar via Docker Compose

Pré-requisitos:

- Docker

Passos:

1. Configure os arquivos `.env` com base nos `.env.example` de cada serviço:
   - `api-nest/.env`
   - `frontend-react/.env`
   - `collector-py/.env`
   - `worker-go/.env`

2. Na raiz do projeto (`WeatherDashboard/`), execute:

   ```sh
   docker compose up -d --build
   ```

3. Serviços que sobem com o `docker-compose`:
   - **MongoDB** (banco de dados)
   - **RabbitMQ** (fila de mensagens)
   - **collector** (serviço Python)
   - **api** (API NestJS)
   - **worker** (serviço Go)
   - **frontend** (aplicação web em Nginx)

Para parar:

```sh
docker compose down
```

---

## 2. Como rodar o serviço Python (collector-py) localmente

Dentro de [`collector-py`](collector-py):

1. Crie o arquivo `.env` com base em [`collector-py/.env.example`](collector-py/.env.example).

2. Crie e ative um ambiente virtual (opcional, mas recomendado):

   ```sh
   cd collector-py
   python -m venv .venv
   source .venv/bin/activate  # Linux/macOS
   .venv\Scripts\activate   # Windows
   ```

3. Instale as dependências:

   ```sh
   pip install -r requirements.txt
   ```

4. Execute o coletor:

   ```sh
   python collector.py
   ```

O serviço irá:

- Consultar a API do **Open-Meteo** usando as coordenadas e timezone do `.env`;
- Exibir os dados no console;
- Enviar os dados como mensagem JSON para a fila RabbitMQ configurada.

---

## 3. Como rodar o worker Go localmente

Dentro de [`worker-go`](worker-go):

1. Crie o arquivo `.env` com base em [`worker-go/.env.example`](worker-go/.env.example).

   Atenção para:
   - `RABBITMQ_URL`  
   - `QUEUE_NAME` (deve bater com o do collector-py)  
   - `API_BASE_URL` e paths (`API_WEATHER_PATH`, `API_LOGIN_PATH`)  
   - `API_LOGIN` e `API_PASSWORD` (usuário que o worker usará para logar na API)

2. Certifique-se de ter o Go instalado (versão compatível com o `go.mod`).

3. Rodar diretamente:

   ```sh
   cd worker-go
   go run main.go
   ```

   ou, para compilar e rodar o binário:

   ```sh
   go build -o worker .
   ./worker
   ```

O worker irá:

- Efetuar login na API NestJS (`/api/auth/login`) usando as credenciais do `.env`;
- Conectar ao RabbitMQ e consumir mensagens da fila configurada;
- Para cada mensagem de clima, chamar a API (`/api/weather`) para persistir os dados.

---

## 4. Como rodar a API (NestJS) localmente

Dentro de [`api-nest`](api-nest):

1. Crie o arquivo `.env` com base em [`api-nest/.env.example`](api-nest/.env.example):

   - `MONGO_URI` (ex.: `mongodb://localhost:27017/weatherApp`)
   - `JWT_SECRET`
   - `PORT` (opcional, padrão 3000)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NICKNAME`
   - `GEMINI_API_KEY` [chave da API do Gemini](https://aistudio.google.com/api-keys)

2. Instale as dependências:

   ```sh
   cd api-nest
   npm install
   ```

3. Rode em modo desenvolvimento:

   ```sh
   npm run start:dev
   ```

A API irá:

- Expor endpoints de **auth**, **users**, **weather**, **export**, **external-api** e **ai-insights** sob o prefixo `/api` (ver abaixo “URLs principais”);
- Conectar ao MongoDB;
- Conectar ao RabbitMQ (indireta/indiretamente via worker);
- Criar automaticamente um usuário admin com base nas variáveis `ADMIN_*` caso não exista.

### Integrações principais da API

- **Open-Meteo**: integração indireta, via `collector-py` + `worker-go`, que publicam e consomem dados até a API de clima.
- **API externa Elden Ring**  
  Módulo [`ExternalApiModule`](api-nest/src/external-api/external-api.module.ts) com controller [`ExternalApiController`](api-nest/src/external-api/external-api.controller.ts) e service [`ExternalApiService`](api-nest/src/external-api/external-api.service.ts), consumindo a API pública de Elden Ring para listar chefes com paginação e filtro por nome.
- **Gemini (Google GenAI)**  
  Módulo [`AiInsightsModule`](api-nest/src/ai-insights/ai-insights.module.ts), usando [`GeminiService`](api-nest/src/ai-insights/gemini.service.ts) dentro de [`AiInsightsService`](api-nest/src/ai-insights/ai-insights.service.ts) para gerar **insights climáticos com saida estruturada em JSON** (overview, warnings, recommendations, ideas) a partir dos dados salvos em `weather`.

---

## 5. Como rodar o frontend (React) localmente

Dentro de [`frontend-react`](frontend-react):

1. Crie o arquivo `.env` com base em [`frontend-react/.env.example`](frontend-react/.env.example):

   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   ```

2. Instale as dependências:

   ```sh
   cd frontend-react
   npm install
   ```

3. Rode o servidor de desenvolvimento:

   ```sh
   npm run dev
   ```

4. Acesse no navegador:

   - `http://localhost:5173/` (porta padrão do Vite)

O frontend permite:

- Login / cadastro de usuário;
- Visualização de tabela de clima com filtros, paginação e exportação CSV/XLSX;
- Visualização de gráficos a partir dos dados filtrados;
- Gerenciamento de perfil de usuário (edição de nickname/email/senha, listagem básica de usuários, exclusão de conta);
- Consumo dos insights de IA gerados pela API (visão geral, por localização, por ID de registro);
- Explorar dados da API externa (Elden Ring bosses) em uma aba dedicada.

---

## 6. URLs principais

Assumindo execução local padrão (sem Docker) ou usando as portas do `docker-compose.yml`:

### API (NestJS)

Prefixo configurado em [`main.ts`](api-nest/src/main.ts):

- **Base da API**:  
  `http://localhost:3000/api`

- **Auth**:  
  `POST /api/auth/login`

- **Usuários**:  
  `GET /api/users`  
  `POST /api/users`  
  `PUT /api/users/:id`  
  `DELETE /api/users/:id`

- **Clima (Weather)**:  
  `GET /api/weather`  
  `POST /api/weather` (usado pelo worker)  
  (outros conforme implementação do módulo)

- **Exportação**:  
  `GET /api/weather/export/csv`  
  `GET /api/weather/export/xlsx`

- **API externa (Elden Ring)**:  
  `GET /api/external-api/bosses` (com paginação e parâmetros de filtro)

- **AI Insights (Gemini)**:  
  `GET /api/ai/weather` – visão geral dos últimos registros  
  `GET /api/ai/weather/:id` – insights por ID de registro de clima  
  `GET /api/ai/weather/location/:location` – insights por localização

- **Swagger (documentação)**:  
  `http://localhost:3000/api/docs`

### Frontend

- **Aplicação web**:  
  - Ambiente local (Vite dev server): `http://localhost:5173/`  
  - Via Docker (Nginx, porta 5173 mapeada): `http://localhost:5173/`

### RabbitMQ

- **Dashboard de gestão do RabbitMQ** (se usando o compose padrão):  
  `http://localhost:15672/`  
  (login padrão RabbitMQ: `guest` / `guest`, a menos que alterado no compose/imagem)

---

## 7. Usuário padrão (acesso inicial)

A API cria automaticamente um usuário admin na inicialização, de acordo com as variáveis de ambiente em [`api-nest/.env`](api-nest/.env):

- `ADMIN_EMAIL` (padrão no código: `admin@example.com`)
- `ADMIN_PASSWORD` (padrão: `123456`)
- `ADMIN_NICKNAME` (padrão: `admin`)

Portanto, caso você use os valores padrão do código (sem definir variáveis no `.env`):

- **E-mail**: `admin@example.com`  
- **Senha**: `123456`

Use essas credenciais na tela de login do frontend (`/`) para o primeiro acesso.

---

## 8. Estrutura de pastas (resumo)

- [`api-nest`](./api-nest) – API NestJS (MongoDB, JWT, exportações, API externa, Gemini)
- [`frontend-react`](./frontend-react) – SPA React (dashboard de clima)
- [`collector-py`](./collector-py) – Coletor Python (Open-Meteo → RabbitMQ)
- [`worker-go`](./worker-go) – Worker Go (RabbitMQ → API NestJS)
- [`docker-compose.yml`](./docker-compose.yml) – Orquestração dos serviços

## 9. Vídeo de demonstração
https://youtu.be/K51vxXXU8Ug