<div align="center">

# 🌦️ Weather Microservices Flow

### Monitoramento climático distribuído com Inteligência Artificial

![Badge Status](https://img.shields.io/badge/Status-Finalizado-00C853?style=for-the-badge&logo=checkmark)
![Badge License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

<br />

<img src="image.png" alt="Dashboard Preview" width="100%">

<br />

[Sobre](#-sobre) • [Arquitetura](#-arquitetura) • [Como Rodar](#-como-rodar) • [Tecnologias](#-tech-stack) • [API](#-documentação-da-api)

</div>

---

## 📖 Sobre

Sistema robusto de microsserviços projetado para coletar, processar e analisar dados meteorológicos em tempo real. O diferencial do projeto é a **Orquestração de Múltiplas Linguagens** (Python, Go, TypeScript) e a integração com **IA Generativa** para criar recomendações climáticas personalizadas.

---

## 🏗️ Arquitetura

O sistema utiliza uma arquitetura orientada a eventos (Event-Driven) para garantir alta performance e desacoplamento.

```mermaid
graph LR
    A[☁️ OpenWeather] -->|Coleta Periódica| B(🐍 Python Coletor)
    B -->|Mensageria| C{🐰 RabbitMQ}
    C -->|Processamento Rápido| D(🐹 Go Worker)
    D -->|HTTP POST| E[🦁 NestJS Core API]
    E <-->|Persistência| F[(🍃 MongoDB)]
    E <-->|Análise| G[🧠 OpenAI GPT-4]
    H[⚛️ React Frontend] -->|REST API| E
````

### Fluxo de Dados:

1.  **Coleta:** O serviço em **Python** busca dados externos a cada intervalo.
2.  **Fila:** Os dados brutos são enviados para o **RabbitMQ** para evitar gargalos.
3.  **Processamento:** O worker em **Go** (Golang) consome a fila com alta velocidade, trata os dados e envia para a API.
4.  **Core:** A API em **NestJS** salva no banco, gerencia usuários e solicita insights para a IA.
5.  **Visualização:** O usuário final visualiza tudo em tempo real no dashboard **React**.

-----

## 🚀 Como Rodar

Como o projeto é totalmente containerizado, você precisa apenas do Docker.

### 1\. Configure as Variáveis

Crie um arquivo `.env` na raiz do projeto:

```env
OPENAI_API_KEY=sk-proj-sua-chave-aqui
```

### 2\. Execute a Orquestração

Na raiz do projeto, rode o comando mágico:

```bash
docker compose up -d --build
```

### 3\. Acesse a Aplicação

| Serviço | URL | Credenciais Padrão (Seed) |
| :--- | :--- | :--- |
| **Frontend (Dashboard)** | `http://localhost:5173` | **User:** `admin@teste.com`<br>**Pass:** `Admin@123` |
| **Backend (API/Swagger)** | `http://localhost:3000/api` | - |

-----

-----

## 🧪 Documentação da API

A API é totalmente documentada via Swagger.

  * 🔐 **POST /auth/login**: Autenticação e geração de JWT.
  * 🌤️ **GET /weather**: Histórico completo de coletas.
  * 🤖 **GET /insights**: Análise climática gerada por IA.
  * 📊 **GET /weather/export/xlsx**: Download de relatórios gerenciais.

-----
Desenvolvido com 💙 por Gustavo
