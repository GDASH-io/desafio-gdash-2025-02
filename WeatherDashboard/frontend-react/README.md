# Frontend – WeatherDashboard

SPA em **React + Vite + TypeScript + Tailwind + shadcn/ui** que funciona como painel web do sistema **Relatório de Clima**.

Principais módulos da aplicação:

- **Autenticação** (login / cadastro)
- **Dashboard de clima**
  - Tabela com filtros, paginação e exportação CSV/XLSX
  - Gráficos de clima
- **Gestão de usuários** (perfil e listagem básica)
- **Insights de IA** (integração com Gemini via API)
- **Exploração Elden Ring** (integração com API externa)

A aplicação consome a API NestJS em `/api` (configurável via `VITE_API_BASE_URL`).

---

## 1. Como rodar o frontend localmente

### 1.1. Pré-requisitos

- Node.js
- npm

### 1.2. Configurar `.env`

Na pasta [`frontend-react`](./):

1. Crie um arquivo `.env` com base em [`.env.example`](./.env.example):

   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   ```

   Ajuste se sua API estiver em outra URL/porta.

### 1.3. Instalar dependências

```sh
cd frontend-react
npm install
```

### 1.4. Rodar em modo desenvolvimento

```sh
npm run dev
```

Acesse:

- `http://localhost:5173/`

---

## 2. Como rodar o frontend via Docker

Com a API já disponível (local ou em outro host):

1. Certifique-se de que o `.env` do frontend está configurado (principalmente `VITE_API_BASE_URL`).
2. Na raiz do monorepo (`WeatherDashboard/`), use o Docker Compose (recomendado):
   ```sh
   docker compose up -d --build frontend
   ```
   ou, apenas dentro do frontend:

   ```sh
   cd frontend-react
   docker build -t weather-frontend .
   docker run -p 5173:80 --env-file .env weather-frontend
   ```

Acesse:

- `http://localhost:5173/`

---

## 3. Estrutura geral do frontend

Principais arquivos/pastas:

- [`src/main.tsx`](src/main.tsx) – Bootstrap da aplicação React.
- [`src/App.tsx`](src/App.tsx) – Fluxo de autenticação (login/registro) e montagem do `Dashboard`.
- [`src/pages/Dashboard.tsx`](src/pages/Dashboard.tsx) – Página principal com abas:
  - Tabela, Gráficos, Usuários, IA Insights, Descobrir.
- [`src/pages/WeatherTableTab.tsx`](src/pages/WeatherTableTab.tsx) – Tabela de registros de clima.
- [`src/pages/WeatherChartsTab.tsx`](src/pages/WeatherChartsTab.tsx) + [`src/pages/Charts.tsx`](src/pages/Charts.tsx) – Gráficos com a lib **Recharts**.
- [`src/pages/UsersTab.tsx`](src/pages/UsersTab.tsx) – Gestão de usuário.
- [`src/pages/AiInsightsTab.tsx`](src/pages/AiInsightsTab.tsx) – Consumo dos insights de IA.
- [`src/pages/DiscoverTab.tsx`](src/pages/DiscoverTab.tsx) – Exploração de bosses de Elden Ring.
- [`src/lib/api.ts`](src/lib/api.ts) – Cliente HTTP com `apiFetch` e manuseio de token JWT.
- [`src/lib/auth.ts`](src/lib/auth.ts) – Login, registro e armazenamento de usuário autenticado.
- [`src/lib/user.ts`](src/lib/user.ts) – Operações de usuário autenticado (`getCurrentUser`, `updateCurrentUser`, etc.).
- [`src/types/weather.ts`](src/types/weather.ts) – Estrutura dos dados de clima.
- [`src/types/eldenRing.ts`](src/types/eldenRing.ts) – Estrutura dos dados da API de Elden Ring.
- [`src/components/ui/*`](src/components/ui) – Componentes de UI (Card, Button, Input, Label etc.) baseados em **shadcn/ui**.
- [`tailwind.config.js`](tailwind.config.js) + [`src/index.css`](src/index.css) – Configuração de tema, cores e estilos globais.

---

## 4. Fluxo de autenticação

### 4.1. Login

Implementado em [`src/App.tsx`](src/App.tsx):

- Formulário de login (email/senha).
- Chama [`login`](src/lib/auth.ts) → `POST /api/auth/login`.
- Ao logar:
  - Token JWT é salvo via [`setAuthToken`](src/lib/api.ts).
  - Dados do usuário são salvos via `setAuthUser`.
  - O App passa a renderizar o [`Dashboard`](src/pages/Dashboard.tsx).

### 4.2. Cadastro

Tela de registro em [`src/pages/Register.tsx`](src/pages/Register.tsx):

- Chama [`registerUser`](src/lib/auth.ts) → `POST /api/users`.
- Em seguida faz login automático com as mesmas credenciais.
- Ao sucesso, volta ao fluxo autenticado (`Dashboard`).

---

## 5. Dashboard e funcionalidades de clima

A página principal [`Dashboard`](src/pages/Dashboard.tsx) gerencia:

- Filtros globais:
  - Localização
  - Data inicial / final
  - Temperatura mínima / máxima
- Paginação de registros:
  - Página atual
  - Total de páginas / registros
- Abas ativas:
  - `table`, `charts`, `users`, `ai`, `discover`
- Tema:
  - `Escuro` / `Claro` (armazenado em estado local)

### 5.1. Aba “Tabela” – registros de clima

Componente: [`WeatherTableTab`](src/pages/WeatherTableTab.tsx).

Funcionalidades:

- Consulta à API:
  - `GET /api/weather` com `page`, `limit`, `location`, `dateFrom`, `dateTo`, `minTemp`, `maxTemp`.
- Filtros:
  - Campo de texto para localização.
  - Inputs de data para intervalo (`dateFrom`, `dateTo`).
  - Inputs numéricos para temperatura mínima/máxima.
- Paginação:
  - Botões “Anterior” / “Próxima”.
  - Exibição de página atual e total.
- Exportação:
  - `Exportar CSV` → `GET /api/weather/export/csv`.
  - `Exportar Excel` → `GET /api/weather/export/xlsx`.
- Detalhes do registro:
  - Clique em uma linha da tabela abre um painel com:
    - ID, data, localização, temperatura, umidade, chuva, prob. de chuva, vento, nuvens.
  - O ID é usado posteriormente na aba de IA.

### 5.2. Aba “Gráficos” – visualizações de clima

Componentes:

- [`WeatherChartsTab`](src/pages/WeatherChartsTab.tsx)
- [`WeatherCharts`](src/pages/Charts.tsx)

Comportamento:

- Reaproveita os filtros globais do Dashboard.
- Busca uma amostra maior (ex.: até 1000 registros) para gráficos:
  - `GET /api/weather?page=1&limit=1000&...`
- Renderiza gráficos com **Recharts**:
  - Temperatura ao longo do tempo.
  - Chuva, umidade, vento, nuvens.
- Exibe mensagem amigável quando não há dados suficientes para os filtros atuais.

---

## 6. Gestão de usuários

Aba “Usuários” em [`UsersTab`](src/pages/UsersTab.tsx), controlada pelo [`Dashboard`](src/pages/Dashboard.tsx).

### 6.1. Dados carregados

Quando a aba é ativada:

- `getAllUsers()` → `GET /api/users`
- `getCurrentUser()`:
  - Usa `getAuthUser()` (cache local) ou, se necessário, pega o primeiro usuário da lista.

### 6.2. Funcionalidades

- **Lista de usuários**:
  - Exibição de nickname, email e data de criação.
- **Seus dados**:
  - E-mail, apelido, data de criação.
- **Atualização de perfil**:
  - Atualização de nickname e senha via `updateCurrentUser` → `PUT /api/users/:id`.
- **Exclusão de conta**:
  - `deleteCurrentUser` → `DELETE /api/users/:id`.
  - Modal de confirmação antes de efetivar a exclusão.
  - Após excluir, o usuário é deslogado.

---

## 7. IA Insights (Gemini via API)

Aba “IA Insights” em [`AiInsightsTab`](src/pages/AiInsightsTab.tsx).

A API NestJS, por sua vez, integra com Gemini e retorna um JSON estruturado:

- `overview`: visão geral do clima.
- `warnings`: avisos.
- `recommendations`: recomendações práticas.
- `ideas`: ideias de atividades.

### 7.1. Ações disponíveis

Controladas pelo [`Dashboard`](src/pages/Dashboard.tsx) com `fetchAiOverview`, `fetchAiByLocation`, `fetchAiByEntryId`:

- **Visão geral (todos)**:
  - `GET /api/ai/weather`
- **Por localização**:
  - Reusa o filtro de localização da aba Tabela.
  - `GET /api/ai/weather/location/:location`
- **Por ID de registro**:
  - Usuário cola o ID copiado da tabela de registros.
  - `GET /api/ai/weather/:id`

A aba exibe estados de carregamento, erro e o resultado formatado em listas (avisos, recomendações, ideias).

---

## 8. Explorar dados de Elden Ring

Aba “Descobrir” em [`DiscoverTab`](src/pages/DiscoverTab.tsx).

Integração com a API externa de Elden Ring via endpoints da API NestJS:

- `GET /api/external-api/bosses?name=...&page=...`

Funcionalidades:

- Campo de busca por nome de boss.
- Paginação básica sobre os resultados.
- Cards com:
  - Nome, localização, descrição curta e outras informações.
- Modal detalhada:
  - Descrição completa, possíveis atributos adicionais (vida, drops, etc. dependendo da resposta da API).

---

## 9. Cliente HTTP e autenticação

### 9.1. `apiFetch`

Implementado em [`src/lib/api.ts`](src/lib/api.ts):

- Monta a URL final usando `VITE_API_BASE_URL`.
- Anexa `Authorization: Bearer <token>` quando há token salvo.
- Define `Content-Type: application/json` por padrão.
- Em caso de erro (`res.ok === false`), lança `Error` com texto retornado pela API.

### 9.2. `auth.ts`

Implementado em [`src/lib/auth.ts`](src/lib/auth.ts):

- `login(email, password)`:
  - `POST /auth/login`
  - Salva token JWT (`setAuthToken`) e dados do usuário (`setAuthUser`).
- `registerUser(email, password, nickname)`:
  - `POST /users` para criar novo usuário.
- `getAuthUser() / setAuthUser()`:
  - Leitura/escrita do usuário autenticado em `localStorage` (ou mecanismo equivalente).

---

## 10. Estilo, UI e tema

- **Tailwind CSS** configurado em [`tailwind.config.js`](tailwind.config.js) e [`src/index.css`](src/index.css).
- **shadcn/ui**:
  - Configuração em [`shadcn.config.json`](shadcn.config.json).
  - Componentes como [`Card`](src/components/ui/card.tsx), [`Button`](src/components/ui/button.tsx), [`Input`](src/components/ui/input.tsx), [`Label`](src/components/ui/label.tsx) são usados em toda a interface.
- **Tema Claro/Escuro**:
  - Controlado por estado `theme` no [`Dashboard`](src/pages/Dashboard.tsx).
  - Botão de alternância usa ícones `Moon` e `Sun` (via `lucide-react`).

---

## 11. Scripts úteis

Definidos em [`package.json`](package.json):

- `npm run dev` – servidor de desenvolvimento.
- `npm run build` – build de produção (TypeScript + Vite).
- `npm run preview` – preview do build.
- `npm run lint` – lint dos arquivos `ts/tsx`.

---

## 12. Notas

- Para uso adequado, a API NestJS deve estar rodando e acessível pela URL configurada em `VITE_API_BASE_URL`.