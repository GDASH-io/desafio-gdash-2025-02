# GDASH Weather Ops

Aplicação full-stack desenvolvida para o desafio GDASH 2025/02. O projeto integra coleta de dados climáticos em Python, fila RabbitMQ, worker em Go, API NestJS com MongoDB e frontend React + Vite estilizado 100% com componentes do shadcn/ui. Toda a stack roda via Docker Compose e há um modo de desenvolvimento com hot reload tanto para o backend quanto para o frontend.

## Principais capacidades

- **Pipeline completo**: serviço Python consome OpenWeather, publica em RabbitMQ, worker Go normaliza os dados e envia para a API.
- **API NestJS**: autenticação JWT, CRUD completo de usuários (com criação automática de admin), ingestão e consulta de logs de clima, exportação CSV/XLSX e geração de insights de IA baseados no histórico recente.
- **Frontend React + shadcn/ui**: tela de login, dashboard protegido com cards, gráficos, tabela histórica, botões de exportação e painel de insights (heurísticos + IA Gemini), além de gestão de usuários em modais/drawers shadcn.
- **Módulo opcional de infraestrutura**: consulta dados abertos da ANEEL (GD e SIGA via CKAN DataStore) e exibe lista paginada no frontend, sem interferir no pipeline de clima.
- **Observabilidade e Resiliência**: logs estruturados, validações, retries no worker Go e healthchecks configurados no Docker Compose.
- **Ambientes distintos**: `docker-compose.yml` para execução pronta para demonstração e `docker-compose.dev.yml` para desenvolvimento com watch mode automático (Nest `start:dev` + Vite dev server).

## Arquitetura em alto nível

```
OpenWeather → Collector (Python) → RabbitMQ queue → Worker (Go) → API NestJS → MongoDB
                                                                              ↓
                                                         CSV/XLSX exports + AI insights
                                                                              ↓
                                                               React + Vite + shadcn/ui
```

| Serviço        | Stack                         | Porta exposta | Responsabilidade principal                                       |
| -------------- | ----------------------------- | ------------- | ---------------------------------------------------------------- |
| `collector`    | Python 3.12 + httpx + pydantic | —             | Consome OpenWeather periodicamente e publica mensagens na fila   |
| `rabbitmq`     | RabbitMQ 3 + Prometheus plug-in| 5672 / 15672  | Message broker e dashboard de monitoramento                      |
| `worker`       | Go 1.22                        | —             | Lê a fila, transforma, chama a API com API-key e faz retry       |
| `api`          | NestJS 11 + MongoDB           | 3000          | Autentica usuários, persiste logs, gera insights, exporta dados |
| `mongo`        | MongoDB 6                      | 27017         | Persistência dos dados                                           |
| `frontend`     | React 18 + Vite + shadcn/ui    | 5173          | UI autenticada com dashboard, insights e CRUD de usuários        |

## Requisitos

- Docker 24+
- Docker Compose v2
- (Opcional) Node.js 20+ / npm 10+ para rodar testes locais sem containers

## Configuração

1. Copie `.env.example` para `.env` e ajuste os valores (principalmente `MONGO_URI`, `JWT_SECRET`, `DEFAULT_ADMIN_*`, `OPENWEATHER_API_KEY`, `VITE_API_BASE_URL`, `API_INTERNAL_KEY` e, opcionalmente, `GEOAPIFY_API_KEY` para a aba de infraestrutura).
2. Execute o stack completo:
   ```bash
   docker compose up --build
   ```
3. Para desenvolvimento com hot reload (Vite + Nest `start:dev`), use o override:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
   ```
   O override monta os diretórios `backend/` e `frontend/` no container e executa `npm install && npm run start:dev` / `npm run dev` automaticamente, evitando reiniciar o Docker a cada alteração.

### Como configurar o `.env` a partir do `.env.example`

- Duplique o arquivo base: `cp .env.example .env`.
- Preencha segredos obrigatórios:
  - `MONGO_URI` com a string de conexão do seu MongoDB;
  - `JWT_SECRET` com um valor forte e aleatório;
  - `API_INTERNAL_KEY` e `WORKER_API_KEY` com o mesmo token compartilhado (worker → API);
  - `OPENWEATHER_API_KEY` com a sua chave do OpenWeather.
- Ajuste credenciais padrão do admin (`DEFAULT_ADMIN_*`) se não quiser usar `admin@example.com / admin123`.
- Adeque URLs conforme o ambiente:
  - Em Docker Compose, mantenha `VITE_API_BASE_URL` e `WORKER_API_BASE_URL` como `http://api:3000/api`;
  - Se rodar API/Frontend fora dos containers, troque para `http://localhost:3000/api` ou a URL externa que estiver usando.
- Chaves opcionais:
  - `GEMINI_API_KEY` habilita a camada de IA; sem ela só o resumo heurístico é exibido;
  - `GEOAPIFY_API_KEY` pode ficar em branco se não usar o módulo de infraestrutura.
- Não versione o `.env`; somente o `.env.example` com placeholders deve ir para o repositório.

Variáveis importantes:

- `DEFAULT_ADMIN_*`: credenciais do usuário padrão criado automaticamente;
- `API_INTERNAL_KEY`: chave compartilhada entre worker Go e API;
- `WEATHER_INSIGHT_TTL_MINUTES`: define por quanto tempo o backend reaproveita o último insight analítico antes de recalcá-lo;
- `GEMINI_API_KEY` / `GEMINI_MODEL`: habilitam a camada IA híbrida. Sem chave, apenas o resumo heurístico é retornado; com a chave, o serviço chama o Gemini (via cache) e anexa um texto enriquecido.
- `GEOAPIFY_API_KEY`: obsoleto para o módulo de energia (dados ANEEL são públicos); pode ser mantido sem uso.

### Insights baseados em IA

O backend gera métricas determinísticas assim que novos logs entram e armazena um documento em `weather_insights`. Quando `GEMINI_API_KEY` está configurada:
1. A cada recálculo (ou `refresh=true` no endpoint), os números consolidados são enviados ao Gemini;
2. O texto retornado é cacheado junto às métricas, obedecendo o TTL definido (`WEATHER_INSIGHT_TTL_MINUTES`);
3. O frontend exibe o rótulo “IA” quando o resumo veio do modelo.  

Isso mantém os custos praticamente nulos (apenas algumas chamadas por hora) e ainda garante que os insights numéricos continuem disponíveis mesmo sem o serviço externo.

### Credenciais padrão

- Usuário admin criado automaticamente: `admin@example.com / 123456` (configurável via `.env`).

## API – principais endpoints

Todos os endpoints (exceto `POST /auth/login` e `POST /weather/logs`) exigem JWT válido. O worker Go usa uma API-key (`x-api-key`) validada pelo `ApiKeyGuard`.

| Método & rota              | Proteção         | Descrição                                                |
| -------------------------- | ---------------- | -------------------------------------------------------- |
| `POST /auth/login`         | pública          | Autentica o usuário e retorna token + perfil             |
| `GET /weather/logs`        | JWT              | Lista últimas leituras (limit configurável)              |
| `GET /weather/logs/latest` | JWT              | Retorna a última medição (404 se vazio)                  |
| `GET /weather/stats/summary` | JWT            | Estatísticas agregadas do período (média, min, max etc.) |
| `GET /weather/insights`    | JWT              | Insights de IA + índice de conforto climático            |
| `GET /weather/export.csv`  | JWT              | Download CSV completo                                    |
| `GET /weather/export.xlsx` | JWT              | Download XLSX completo                                   |
| `POST /weather/logs`       | API Key interna  | Recebe logs vindos do worker                             |
| `GET /energy/sites`        | JWT              | Lista instalações de energia (dados ANEEL – SIGA diário) paginadas |
| `GET /users`               | JWT + admin      | Lista usuários                                           |
| `POST /users`              | JWT + admin      | Cria usuário (hash com bcrypt)                           |
| `PATCH /users/:id`         | JWT + admin      | Atualiza dados ou senha                                  |
| `DELETE /users/:id`        | JWT + admin      | Remove usuário                                           |

### Insights e exportação

`WeatherService.generateInsights` calcula tendências, média de temperatura/umidade, índice de conforto (0–100) e emite alertas (`info`, `warning`, `critical`). Os exportadores CSV/XLSX reutilizam o mesmo DTO e adicionam cabeçalhos amigáveis.

## Frontend

- Construído com React + Vite, usando Tailwind e exclusivamente componentes shadcn/ui (Button, Card, Dialog, Tabs, Table, Alert, etc.).
- Tela de **login** → salva token e usuário no `localStorage`.
- **Dashboard** autenticado com:
  - cards de métricas principais;
  - gráfico de temperatura (SVG simples) + tabela histórica;
  - painel de insights com badges de severidade e timestamp;
  - botões para baixar CSV/XLSX e forçar refresh de dados.
- **Gestão de usuários**: listagem, criação, edição e remoção, com validação e feedback visual.
- Polling automático (30s) e `autoLogout` em caso de 401.

## Pipeline Python → RabbitMQ → Go → NestJS

1. **collector-python** busca dados no OpenWeather (cidade configurada via `.env`), transforma com Pydantic e publica JSON normalizado em `weather.readings`.
2. **RabbitMQ** mantém o buffer e aplica QoS para 10 mensagens por worker.
3. **worker-go** consome a fila, adiciona metadados (retries), envia `POST /weather/logs` com `x-api-key` e faz `nack` com requeue quando necessário (até 3 tentativas).
4. **API NestJS** valida DTOs, persiste no Mongo e dispara logging estruturado. Endpoints protegidos usam `JwtAuthGuard` + `RolesGuard`.
5. **Frontend** consome `GET /weather/*` usando fetch autenticado e exibe tudo no dashboard.

## Testes e lint

- Backend:
  ```bash
  cd backend
  npm install
  npm run lint
  npm test
  ```
- Frontend:
  ```bash
  cd frontend
  npm install
  npm run lint
  npm run test
  ```
- Worker e Collector podem ser testados com `go test ./...` e `pytest` (quando aplicável) em seus respectivos diretórios.

## Vídeo de demonstração


```
Vídeo: https://youtu.be/8QZxBxmXdn8
```

---

Com isso você tem uma base completa, íntegra e profissional pronta para avaliação – basta ajustar as variáveis de ambiente e executar um dos comandos de Compose para visualizar toda a solução em funcionamento.
