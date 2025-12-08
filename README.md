## 🧭 Arquitetura e Fluxo de Dados

1.  **Coleta (Python):** O serviço Python busca dados climáticos e os envia para a fila (Redis).
2.  **Fila (Redis):** O Redis é utilizado como Message Broker e para cache dos logs recentes.
3.  **Processamento (Go Worker):** O Worker em Go consome a fila e envia os logs via HTTP para a API NestJS.
4.  **Backend (NestJS API):** Recebe os logs, armazena no MongoDB, gerencia usuários e orquestra a Geração de Insights de IA.
5.  **Persistência (MongoDB):** Armazena logs de clima e dados de usuários.
6.  **Visualização (React Frontend):** Consome a API NestJS para exibir o Dashboard.

## 🛠️ Stack Tecnológica

| Componente         | Linguagem/Framework | Serviço                    | Propósito                                           |
| :----------------- | :------------------ | :------------------------- | :-------------------------------------------------- |
| **Frontend**       | TypeScript / React  | `frontend`                 | Dashboard, Login, CRUD de Usuários                  |
| **Backend API**    | TypeScript / NestJS | `api`                      | Core do sistema, CRUD, Autenticação, IA, Exportação |
| **Worker**         | Go                  | `go-worker`                | Consumo da Fila, Validação, Retry                   |
| **Coletor**        | Python              | `python-collector`         | Coleta periódica de dados climáticos (Open-Meteo)   |
| **Banco de Dados** | N/A                 | `MongoDB Atlas` (ou Local) | Persistência                                        |
| **Fila**           | N/A                 | `Redis` (Local)            | Message Broker e Cache                              |

## ⚙️ Pré-requisitos (Execução Local)

Para rodar o projeto, você precisa ter instalado e configurado:

- **Node.js** (v18+) e **npm**
- **Python** (v3.10+) e **pip**
- **Go** (v1.20+)
- **MongoDB** (Acesso a uma instância, Atlas é recomendado)
- **Redis** (Servidor rodando localmente na porta 6379)
