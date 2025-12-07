````markdown
# 🌦️ Weather Microservices Flow

Sistema de monitoramento climático distribuído, utilizando microsserviços para coleta, processamento, armazenamento e análise inteligente de dados meteorológicos com OpenAI.

![Dashboard Preview](image.png)

![Badge Status](https://img.shields.io/badge/Status-Finalizado-green)
![Badge Stack](https://img.shields.io/badge/Stack-NestJS_|_Go_|_Python_|_React-blue)

## 🏗️ Arquitetura

O projeto segue uma arquitetura orientada a eventos com microsserviços:

1.  **Coletor (Python):** Busca dados climáticos (OpenWeatherMap) periodicamente e publica no RabbitMQ.
2.  **Worker (Go):** Consome a fila, processa os dados com alta performance e envia para a API.
3.  **Core API (NestJS):** Gerencia regras de negócio, banco de dados (MongoDB), Autenticação (JWT) e Integração com IA.
4.  **Frontend (React + Vite):** Dashboard interativo com gráficos (Recharts) e UI moderna (Shadcn/UI).

---

## 🚀 Como Rodar o Projeto

Como o projeto está totalmente containerizado, você só precisa do Docker.

### Pré-requisitos

- Docker & Docker Compose

### 1. Configuração de Ambiente

Crie um arquivo `.env` na raiz do projeto contendo sua chave da OpenAI (necessária para os Insights climáticos):

```env
OPENAI_API_KEY=sk-proj-sua-chave-aqui
```
````

### 2\. Executando a Aplicação (Fullstack)

Na raiz do projeto, execute o comando:

```bash
docker compose up -d --build
```

O Docker irá subir toda a infraestrutura automaticamente:

- **Frontend (Dashboard):** `http://localhost:5173`
- **Backend (API):** `http://localhost:3000`
- **Microsserviços:** Python, Go, Mongo, RabbitMQ

Acesse o Dashboard no navegador: **[http://localhost:5173](https://www.google.com/search?q=http://localhost:5173)**

---

## 👤 Acesso Padrão (Seed)

O sistema cria automaticamente um usuário administrador na primeira execução. Utilize estas credenciais para acessar o Dashboard:

- **Email:** `admin@teste.com`
- **Senha:** `Admin@123`

---

## 🛠️ Stack Tecnológica

### Backend

- **NestJS** (TypeScript) - API Gateway & Business Logic
- **Python 3.9** - ETL & Coleta de Dados
- **Go (Golang)** - High Performance Worker
- **MongoDB** - NoSQL Database
- **RabbitMQ** - Mensageria
- **OpenAI GPT-4o-mini** - Geração de Insights Climáticos

### Frontend

- **React** (Vite)
- **TypeScript**
- **Tailwind CSS**
- **Shadcn/UI** - Componentes Visuais
- **Recharts** - Gráficos de Dados
- **Axios** - Integração API

---

## 🧪 Documentação da API

A documentação completa das rotas (Swagger) está disponível em:
`http://localhost:3000/api`

**Rotas Principais:**

- `POST /auth/login` - Autenticação JWT
- `GET /weather` - Listagem de Logs Climáticos
- `GET /insights` - Análise de Inteligência Artificial
- `GET /weather/export/xlsx` - Download de Relatório (Excel)

---

Desenvolvido como parte de um desafio técnico de arquitetura de software.

```

```
