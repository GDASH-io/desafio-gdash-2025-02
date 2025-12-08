---

# 🌦️ Weather

Uma plataforma completa de monitoramento climático baseada em microsserviços. O sistema coleta dados meteorológicos, processa-os assincronamente através de filas, enriquece as informações com Inteligência Artificial (Google Gemini) e apresenta tudo em um dashboard interativo.

## 🏗️ Arquitetura do Sistema

O projeto utiliza **Docker Compose** para orquestrar múltiplos serviços que se comunicam via HTTP e Mensageria (RabbitMQ).

```mermaid
graph TD
    User((Usuário)) -->|Acessa| Front[Frontend - React/Vite]
    Front -->|REST API| Nest[Backend - NestJS]

    Nest -->|Leitura/Escrita| Mongo[(MongoDB)]
    Nest -->|Gera Insights| Gemini[Google Gemini AI]

    Nest -->|Publica Tarefa| Rabbit[RabbitMQ]

    Rabbit -->|Consome| PyWorker[Worker Python]
    Rabbit -->|Consome| GoWorker[Worker Go]

    PyWorker -->|Fetch Dados| OpenMeteo[API Open-Meteo]
    PyWorker -->|Salva Dados| Mongo
```

---

## 🚀 Tecnologias Utilizadas

### Frontend

- **React + Vite**: SPA rápida e moderna.
- **TypeScript**: Tipagem estática para maior segurança.
- **Axios**: Cliente HTTP com interceptors para JWT.

### Backend (API Gateway)

- **NestJS**: Framework Node.js modular.
- **Mongoose**: Modelagem de dados (ODM).
- **JWT & Passport**: Autenticação segura.
- **Google Generative AI**: Integração com Gemini para gerar resumos e recomendações climáticas.

### Workers & Mensageria

- **Python**: Worker ETL responsável por buscar dados na API Open-Meteo usando `requests` e `pika`.
- **Go (Golang)**: Worker de alta performance para processamento de filas.
- **RabbitMQ**: Message Broker para comunicação assíncrona entre serviços.

### Infraestrutura

- **Docker & Docker Compose**: Containerização de todo o ambiente.
- **MongoDB**: Banco de dados NoSQL.

---

## 📂 Estrutura de Pastas

```text
/
├── backend/           # API NestJS (Auth, Users, AI Controller)
├── frontend/          # React + Vite (Dashboard, Login)
├── fetch-data/        # Worker Python (Fetch Open-Meteo)
├── worker/            # Worker Go (Consumidor de Filas)
├── docker-compose.yml # Orquestrador dos containers
└── README.md
```

---

## ⚙️ Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose instalados.
- Uma chave de API do [Google Gemini](https://ai.google.dev/) (Gratuita).

---

## 🛠️ Como Executar o Projeto

### 1\. Clone o repositório

```bash
git clone https://github.com/henrylsilveira/weather-api.git
cd seu-projeto
```

### 2\. Configuração da API Key (IA)

Abra o arquivo `docker-compose.yml` e localize o serviço `backend`. Adicione sua chave do Gemini nas variáveis de ambiente:

```yaml
backend:
  environment:
    - GEMINI_API_KEY=SUA_CHAVE_AQUI_GEMINI
```

### 3\. Subir os Containers

Na raiz do projeto, execute o comando para construir e iniciar os serviços:

```bash
docker-compose up --build
```

Isso irá iniciar:

- **MongoDB** (Porta 27017)
- **RabbitMQ** (Porta 5672 e Painel na 15672)
- **Backend NestJS** (Porta 3000)
- **Frontend React** (Porta 5173)
- **Workers Python e Go** (Logs no terminal)

### 4\. Acessando a Aplicação

- **Frontend (App):** [http://localhost:5173]
- **Backend (API):** [http://localhost:3000]
- **RabbitMQ (Admin):** [http://localhost:15672] (User: `guest`, Pass: `guest`)

---

## 🔥 Funcionalidades Implementadas

### 1\. Autenticação e Segurança

- Sistema de Login com Token JWT (Bearer).
- Proteção de rotas no Frontend (PrivateRoute).
- Senhas criptografadas com Bcrypt.

### 2\. Inteligência Artificial (Smart Insights)

- O sistema envia dados brutos (temperatura, vento, chuva) para o Gemini.
- A IA retorna um JSON estruturado com:
  - **Resumo:** Texto descritivo do dia.
  - **Recomendações:** Dicas práticas.
- **Cache Inteligente:** Se já existe uma análise para a cidade/data no MongoDB, o sistema retorna do banco para economizar custos de API.

### 3\. Resiliência nos Workers

- Os scripts em Python e Go possuem lógica de **Retry Connection**.
- Se o RabbitMQ demorar para subir, os workers aguardam e tentam reconectar automaticamente, evitando que os containers caiam (`CrashLoopBackOff`).

---

## 🐛 Solução de Problemas Comuns

### O build do Frontend falha no Docker

- **Causa:** Conflito de versão do Node ou dependências do Sistema Operacional (Rollup).
- **Solução:** Verifique se existe um arquivo `.dockerignore` dentro da pasta `/frontend` contendo `node_modules`. O Docker deve instalar as dependências Linux internamente.

### Erro "Connection Refused" nos logs do Python/Go

- **Causa:** O worker iniciou antes do RabbitMQ estar pronto.
- **Solução:** O código atual já trata isso. Aguarde cerca de 10 a 15 segundos nos logs e você verá a mensagem "✅ Conectado ao RabbitMQ".

### Erro de CORS no Frontend

- **Causa:** O navegador bloqueia requisições entre portas diferentes (5173 -\> 3000).
- **Solução:** O Backend NestJS está configurado com `app.enableCors()` no `main.ts`.

---

## 📄 Licença

Este projeto foi desenvolvido para um teste técnico e com o fim de estudo e portfólio. Sinta-se livre para usar e modificar.
