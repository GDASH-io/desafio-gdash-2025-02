# 🌦️ GDash - Plataforma de Monitoramento Climático com IA

Link do vídeo: https://youtu.be/fPXheG9fAto

---

## 🏗️ Arquitetura do Sistema

O projeto adota uma arquitetura de microsserviços containerizados via Docker, composta por 5 serviços principais:

1.  **Collector (Python):** - Coleta dados da API Open-Meteo a cada 60 minutos.
    - Atua como *Producer*, enviando os dados brutos para o RabbitMQ.
2.  **Message Broker (RabbitMQ):** - Gerencia a fila de mensagens `weather_queue`, garantindo desacoplamento e resiliência.
3.  **Worker (Go):** - Microsserviço de alta performance.
    - Consome a fila, valida os dados e os envia via HTTP para a API principal.
4.  **Backend API (NestJS):** - Gerencia a persistência no **MongoDB** (via **Prisma ORM**).
    - Provê autenticação JWT, CRUD de usuários e integração com **Google Gemini AI**.
    - Serve endpoints para o Frontend e para exportação de dados (CSV).
5.  **Frontend (React + Vite):** - Dashboard interativo com gráficos (**Recharts**) e UI moderna (**TailwindCSS**).
    - Consome a API protegida e exibe insights inteligentes.

---

## 🛠️ Tecnologias

| Área | Tecnologias |
| :--- | :--- |
| **Backend** | NestJS, TypeScript, Prisma ORM |
| **Banco de Dados** | MongoDB |
| **Microsserviços** | Python (Coleta), Go (Worker), RabbitMQ (Mensageria) |
| **Frontend** | React, Vite, TypeScript, Tailwind CSS, shadcn/ui |
| **IA** | Google Gemini 1.5 Flash (via SDK `@google/genai`) |
| **Infraestrutura** | Docker, Docker Compose |

---

## 🚀 Funcionalidades

### Principais
-   **📊 Dashboard em Tempo Real:** Visualização gráfica da temperatura e tabela dos últimos 5 registros.
-   **🧠 Insights de IA:** Geração automática de análises climáticas (ex: "Hidrate-se bem") usando o modelo Gemini.
-   **📥 Exportação de Dados:** Botão para baixar todo o histórico climático em formato **CSV**.
-   **🔐 Autenticação:** Sistema de Login seguro com JWT e proteção de rotas.
-   **👤 Gestão de Usuários:** CRUD completo (Criar, Listar, Editar, Excluir) com hash de senha.

### Bônus (Extras)
-   **🌍 Página Explorar:** Integração com a **PokéAPI** externa, demonstrando consumo de APIs de terceiros com paginação e modais de detalhes.

---

## ⚙️ Pré-requisitos

* **Docker** e **Docker Compose** instalados na máquina.

---

## 🔧 Configuração (.env)

O projeto já possui configurações padrão no `docker-compose.yml`, mas você precisa definir as variáveis de ambiente sensíveis.

1.  Crie o arquivo **`backend/.env`**:
    ```env
    DATABASE_URL="mongodb://mongo:27017/gdash?authSource=admin"
    JWT_SECRET="segredo_seguro_gdash_2025"
    PORT=3000
    
    # Gere sua chave em: [https://aistudio.google.com/](https://aistudio.google.com/)
    GEMINI_API_KEY="SUA_CHAVE_DO_GEMINI_AQUI"
    ```

2.  Crie o arquivo **`frontend/.env`**:
    ```env
    VITE_API_URL="http://localhost:3000"
    ```

---

## ▶️ Como Executar

1.  **Subir o ambiente:**
    Na raiz do projeto, execute:
    ```bash
    docker-compose up -d --build
    ```

2.  **Verificar os serviços:**
    Aguarde alguns instantes para o build e inicialização. Verifique se os containers estão rodando:
    ```bash
    docker ps
    ```

3.  **Acessar a Aplicação:**
    * **Frontend (Dashboard):** [http://localhost:5173](http://localhost:5173)
    * **Backend (API):** [http://localhost:3000](http://localhost:3000)

---

## 👤 Acesso Padrão

O sistema executa um *seed* automático ao iniciar o banco de dados pela primeira vez.

* **Email:** `admin@gdash.com`
* **Senha:** `123456`

---

## 🧪 Testando o Pipeline Manualmente

Se quiser ver o fluxo de dados acontecendo agora:

1.  Acompanhe os logs do Worker em Go:
    ```bash
    docker logs -f gdash-worker
    ```
2.  No Dashboard, aguarde a atualização automática (a cada minuto) ou reinicie o container `collector` para forçar um envio imediato:
    ```bash
    docker restart gdash-collector
    ```

---

## 📂 Estrutura de Pastas

```bash
gdash/
├── backend/        # API NestJS (Core do sistema)
├── frontend/       # Interface React (Dashboard)
├── worker/         # Consumidor de fila em Go
├── collector/      # Coletor de dados em Python
└── docker-compose.yml
