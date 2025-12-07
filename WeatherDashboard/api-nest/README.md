# API

API em **NestJS + TypeScript** responsável por:

- Autenticação e gestão de usuários;
- Registro, listagem e exportação de dados de clima;
- Integração com **RabbitMQ** (via worker em Go) para ingestão de dados;
- Integração com **API externa Elden Ring**;
- Integração com **Gemini (Google GenAI)** para gerar insights climáticos em JSON estruturado.

Camadas principais:

- **Controllers** – Expõem os endpoints HTTP (REST + Swagger).
- **Services** – Contêm a lógica de negócio.
- **Schemas/Models (Mongoose)** – Mapeiam os documentos no MongoDB.
- **DTOs** – Validam e tipam payloads de entrada/saída.
- **Guards / Interceptors / Pipes** – Autenticação, autorização e validação.

---

## 1. Como rodar a API localmente

### 1.1. Pré-requisitos

- Node.js
- npm ou pnpm
- MongoDB acessível
- RabbitMQ (para integração completa com o restante do sistema)

### 1.2. Configurar `.env`

Na pasta [`api-nest`](./):

Crie um arquivo `.env` com base em [`.env.example`](./.env.example). Exemplo simplificado:

```env
# App
PORT=3000
JWT_SECRET=supersecret
JWT_EXPIRES_IN=1d

# Mongo
MONGO_URI=mongodb://localhost:27017/weather

# Admin Padrão
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=123456
ADMIN_NICKNAME=admin

# RabbitMQ
RABBITMQ_URL=amqp://guest:guest@localhost:5672/

# Gemini (Google GenAI)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Principais variáveis:

- `MONGO_URI` – Conexão MongoDB.
- `JWT_SECRET` – Segredo e expiração do token JWT.
- `ADMIN_*` – Credenciais para criação automática do usuário admin.
- `GEMINI_API_KEY` – Chave da API do Gemini.

### 1.3. Instalar dependências

```sh
cd api-nest
npm install
```

### 1.4. Rodar em modo desenvolvimento

```sh
npm run start:dev
```

A API ficará disponível em:

- `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`

---

## 2. Arquitetura geral

Arquivos principais:

- [`src/main.ts`](src/main.ts)
  - Configura o app Nest:
    - Prefixo global `/api`;
    - CORS;
    - Swagger (documentação).
- [`src/app.module.ts`](src/app.module.ts)
  - Módulo raiz, importa:
    - `AuthModule`
    - `UsersModule`
    - `WeatherModule`
    - `ExportModule`
    - `ExternalApiModule`
    - `AiInsightsModule`

---

## 3. Módulo de Autenticação (`AuthModule`)

Arquivos típicos:

- [`src/auth/auth.module.ts`](src/auth/auth.module.ts)
- [`src/auth/auth.controller.ts`](src/auth/auth.controller.ts)
- [`src/auth/auth.service.ts`](src/auth/auth.service.ts)
- [`src/auth/jwt.strategy.ts`](src/auth/jwt.strategy.ts)
- [`src/auth/auth.guard.ts`](src/auth/jwt-auth.guard.ts)

### 3.1. Fluxo de login

Endpoint:

- `POST /api/auth/login`

Payload esperado (DTO `LoginDto`):

```ts
export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
```

Controller (`AuthController`):

- Recebe `LoginDto`.
- Chama `AuthService.validateUser(email, password)`.
- Se válido, chama `AuthService.login(user)`:
  - Gera token JWT (`JwtService.sign`).
  - Retorna `{ access_token, user }`.

Service (`AuthService`):

- Usa `UsersService` para buscar o usuário por email.
- Compara senha usando `bcrypt` (hash salvo no MongoDB).
- Monta payload JWT (tipicamente `{ sub: user._id, email, roles, ... }`).

### 3.2. Estratégia JWT e Guard

`JwtStrategy`:

- Lê o token do header `Authorization: Bearer <token>`.
- Valida assinatura usando `JWT_SECRET`.
- Anexa o usuário validado ao `request.user`.

`JwtAuthGuard`:

- Usa a estratégia JWT.
- É aplicado via decorator `@UseGuards(JwtAuthGuard)` em controllers/rotas:
  - Ex.: `@Get('me')` ou `@Get('/weather')`.

---

## 4. Módulo de Usuários (`UsersModule`)

Arquivos típicos:

- [`src/users/users.module.ts`](src/users/users.module.ts)
- [`src/users/users.controller.ts`](src/users/users.controller.ts)
- [`src/users/users.service.ts`](src/users/users.service.ts)
- [`src/users/schemas/user.schema.ts`](src/users/schemas/user.schema.ts)

### 4.1. Schema / Model (Mongoose)

`User` schema:

```ts
@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string; // hash bcrypt

  @Prop({ required: true })
  nickname: string;

  @Prop({ default: 'user' })
  role: string; // 'user' | 'admin', etc.
}

export const UserSchema = SchemaFactory.createForClass(User);
```

### 4.2. Endpoints principais

Controller:

- `POST /api/users` – criar usuário (registro).
- `GET /api/users` – listar usuários (geralmente protegido por `JwtAuthGuard`, possivelmente role admin).
- `GET /api/users/me` (opcional, se implementado) – usuário atual.
- `PUT /api/users/:id` – atualizar dados do usuário.
- `DELETE /api/users/:id` – remover usuário.

Service:

- `create(createUserDto)` – cria usuário, faz hash de senha com `bcrypt`.
- `findAll()` – lista todos os usuários.
- `findByEmail(email)` – auxiliar para auth.
- `update(id, dto)` – atualiza nickname/senha (reaplica hash se senha mudar).
- `remove(id)` – deleta usuário.

### 4.3. Usuário admin padrão

Na inicialização do app (por exemplo em `AppModule` ou `UsersService`):

- Lê `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NICKNAME` do `.env`.
- Verifica se já existe usuário com esse email.
- Caso não exista, cria um novo usuário **admin**.

---

## 5. Módulo de Clima (`WeatherModule`)

Responsável por:

- Receber registros de clima do worker Go;
- Listar registros com filtros e paginação;
- Fornecer dados para exportação (CSV/XLSX) e insights de IA.

Arquivos típicos:

- [`src/weather/weather.module.ts`](src/weather/weather.module.ts)
- [`src/weather/weather.controller.ts`](src/weather/weather.controller.ts)
- [`src/weather/weather.service.ts`](src/weather/weather.service.ts)
- [`src/weather/schemas/weather.schema.ts`](src/weather/schemas/weather.schema.ts)
- DTOs: `create-weather.dto.ts`, `filter-weather.dto.ts`, etc.

### 5.1. Schema `Weather`

Exemplo de schema:

```ts
@Schema({ timestamps: true })
export class Weather {
  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  temperature: number;

  @Prop({ required: true })
  humidity: number;

  @Prop({ required: true })
  rain: number;

  @Prop()
  rainProbability?: number;

  @Prop()
  windSpeed?: number;

  @Prop()
  clouds?: number;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
```

### 5.2. DTO de criação – usado pelo Worker Go

`CreateWeatherDto`:

```ts
export class CreateWeatherDto {
  @IsDateString()
  date: string;

  @IsString()
  location: string;

  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsNumber()
  rain: number;

  @IsOptional()
  @IsNumber()
  rainProbability?: number;

  @IsOptional()
  @IsNumber()
  windSpeed?: number;

  @IsOptional()
  @IsNumber()
  clouds?: number;
}
```

### 5.3. Filtros / Paginação (DTO de query)

`FilterWeatherDto`:

```ts
export class FilterWeatherDto {
  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @IsNumber()
  minTemp?: number;

  @IsOptional()
  @IsNumber()
  maxTemp?: number;

  @Type(() => Number)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsOptional()
  limit?: number = 20;
}
```

### 5.4. Endpoints principais

`WeatherController`:

- `POST /api/weather`  
  - Usado principalmente pelo worker Go (`worker-go`) para enviar dados coletados.
  - Protegido com JWT (worker usa login técnico).
- `GET /api/weather`  
  - Lista registros com filtros, retorna dados paginados.
- (Opcional) `GET /api/weather/:id` – obter um registro específico.

`WeatherService`:

- `create(dto: CreateWeatherDto)` – cria documento no Mongo.
- `findAll(filter: FilterWeatherDto)` – monta query com base nos filtros:
  - `location` (regex/igualdade);
  - `dateFrom`/`dateTo` (range por data);
  - `minTemp`/`maxTemp` (range por temperatura).
- `findOne(id)` – busca por ID.

---

## 6. Módulo de Exportação (`ExportModule`)

Responsável por gerar:

- CSV;
- XLSX;

a partir dos registros de clima filtrados.

Arquivos típicos:

- [`src/export/export.module.ts`](src/export/export.module.ts)
- [`src/export/export.controller.ts`](src/export/export.controller.ts)
- [`src/export/export.service.ts`](src/export/export.service.ts)

### 6.1. Endpoints

`ExportController`:

- `GET /api/weather/export/csv`
- `GET /api/weather/export/xlsx`

Aceitam os mesmos filtros de query de `GET /api/weather` (ex.: `location`, `dateFrom`, etc.).

### 6.2. Lógica de geração

`ExportService`:

- Reutiliza `WeatherService` para buscar dados com mesmos filtros.
- Converte array de `Weather` em:
  - **CSV**: usa libs como `fast-csv`, `papaparse` ou construção manual.
  - **XLSX**: libs como `xlsx` (SheetJS).
- Seta headers adequados:
  - `Content-Type: text/csv` / `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
  - `Content-Disposition: attachment; filename="weather.csv"`.

---

## 7. Módulo API Externa Elden Ring (`ExternalApiModule`)

Responsável por consumir uma API pública de Elden Ring (bosses) e expor endpoints próprios.

Arquivos:

- [`src/external-api/external-api.module.ts`](src/external-api/external-api.module.ts)
- [`src/external-api/external-api.controller.ts`](src/external-api/external-api.controller.ts)
- [`src/external-api/external-api.service.ts`](src/external-api/external-api.service.ts)

### 7.1. Service

`ExternalApiService`:

- Usa `HttpModule` ou `axios` para chamar a API pública.
- Métodos típicos:
  - `findBosses(params)` – busca bosses com paginação e filtro por nome.

### 7.2. Controller / Endpoints

`ExternalApiController`:

- `GET /api/external-api/bosses`  
  Query params:
  - `page`: número da página;
  - `limit`: tamanho da página;
  - `name`: filtro por nome (parcial).

A rota:

1. Valida query params (DTO `ExternalApiQueryDto`).
2. Chama `ExternalApiService.findBosses(dto)`.
3. Devolve uma estrutura paginada (lista, total, etc.).

---

## 8. Módulo de IA (Gemini) – `AiInsightsModule`

Responsável por integrar com **Gemini (Google GenAI)** para gerar insights climáticos em JSON.

Arquivos:

- [`src/ai-insights/ai-insights.module.ts`](src/ai-insights/ai-insights.module.ts)
- [`src/ai-insights/ai-insights.controller.ts`](src/ai-insights/ai-insights.controller.ts)
- [`src/ai-insights/ai-insights.service.ts`](src/ai-insights/ai-insights.service.ts)
- [`src/ai-insights/gemini.service.ts`](src/ai-insights/gemini.service.ts)

### 8.1. `GeminiService`

Encapsula a chamada à API do Gemini:

- Usa `GEMINI_API_KEY` e (opcionalmente) `GEMINI_MODEL` do `.env`.
- Monta prompts do tipo:

```ts
const prompt = `
Você é um assistente de análise climática...
Retorne um JSON com o seguinte formato:
{
  "overview": "...",
  "warnings": ["..."],
  "recommendations": ["..."],
  "ideas": ["..."]
}
Dados de entrada:
${JSON.stringify(weatherData)}
`;
```

- Chama o endpoint do Gemini
- Faz parse da resposta (garantindo que é JSON válido) e retorna para `AiInsightsService`.

### 8.2. `AiInsightsService`

Consome `WeatherService` + `GeminiService`:

- `getOverview()` – Busca registros de clima e pede um resumo geral.
- `getByLocation(location)` – Filtra por `location`.
- `getById(id)` – Analisa um único registro.

Retorna uma estrutura tipada, por exemplo:

```ts
export interface WeatherInsight {
  overview: string;
  warnings: string[];
  recommendations: string[];
  ideas: string[];
}
```

### 8.3. `AiInsightsController` / Endpoints

- `GET /api/ai/weather` – Visão geral.
- `GET /api/ai/weather/location/:location` – Insights por localização.
- `GET /api/ai/weather/:id` – Insights para um registro específico.

Uso típico:

- Protegido com `JwtAuthGuard` (requer login).
- Consumido pelo frontend na aba “IA Insights”.

---

## 9. URLs principais (resumo)

Assumindo `PORT=3000` e prefixo `/api`:

- **Base da API**  
  `http://localhost:3000/api`

- **Auth**  
  `POST /api/auth/login`

- **Usuários**  
  `POST /api/users` – registro  
  `GET /api/users` – listagem (privado)  
  `PUT /api/users/:id` – atualizar  
  `DELETE /api/users/:id` – excluir  

- **Clima (Weather)**  
  `GET /api/weather` – listar com filtros  
  `POST /api/weather` – criação (worker Go / integrações)

- **Exportação**  
  `GET /api/weather/export/csv`  
  `GET /api/weather/export/xlsx`

- **API externa (Elden Ring)**  
  `GET /api/external-api/bosses?name=&page=&limit=`

- **AI Insights (Gemini)**  
  `GET /api/ai/weather`  
  `GET /api/ai/weather/location/:location`  
  (opcional) `GET /api/ai/weather/:id`

- **Swagger**  
  `http://localhost:3000/api/docs`

---

## 10. Integrações no ecossistema

- **Collector Python (`collector-py`)**  
  → Coleta da Open-Meteo → envia JSON para fila RabbitMQ.

- **Worker Go (`worker-go`)**  
  → Consome fila RabbitMQ → Loga na API NestJS (`/api/auth/login`)  
  → Converte payload → `POST /api/weather`.

- **API NestJS (`api-nest`)**  
  → Persiste dados no MongoDB  
  → Exposição REST + exportações + AI insights + Elden Ring.

- **Frontend React (`frontend-react`)**  
  → Consome `/api` para:
  - Login/registro;
  - Tabela/gráficos de clima;
  - Gestão de usuários;
  - IA Insights (Gemini);
  - Exploração Elden Ring.

---

## 11. Dicas e troubleshooting

- **401 em endpoints protegidos**  
  - Verifique se o header `Authorization: Bearer <token>` está sendo enviado.
  - Confirme se o token não expirou (`JWT_EXPIRES_IN`).

- **Problemas de conexão MongoDB**  
  - Teste `MONGO_URI` com algum cliente Mongo.
  - Verifique se o serviço do Docker está expondo a porta correta.

- **Gemini não respondendo / erros 4xx/5xx**  
  - Confirme `GEMINI_API_KEY`.
  - Verifique se a conta possui acesso ao modelo configurado [gemini.service.ts](./src/ai-insights/gemini.service.ts).

Para detalhes adicionais sobre execução completa do sistema:

- [`../README.md`](../README.md) – README raiz (Docker Compose, URLs globais).
- [`../collector-py/readme.md`](../collector-py/readme.md)
- [`../worker-go/readme.md`](../worker-go/readme.md)
- [`../frontend-react/README.md`](../frontend-react/README.md)