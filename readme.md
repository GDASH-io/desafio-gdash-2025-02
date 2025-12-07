# 🌦️ Weather IA — Plataforma de Monitoramento Climático com IA

Video: https://youtu.be/R4AGBw1K-Hc

**Uma solução distribuída, multi-linguagem, orientada a eventos** para coleta, processamento, análise e visualização de dados meteorológicos em tempo real.

Este projeto aplica conceitos modernos de:

* **Microserviços poliglotas**
* **Processamento assíncrono orientado a eventos (RabbitMQ)**
* **IA generativa local (Ollama / HuggingFace)**
* **Monorepo para organização e orquestração**
* **Integração de múltiplas linguagens** (Python, Go, TypeScript, React)

---

# 🧭 Visão Geral da Arquitetura

Este sistema NÃO é um monolito tradicional.
A arquitetura adotada é:

> **Arquitetura de Microserviços Poliglota em Monorepo**
> *Vários serviços independentes, cada um em sua própria linguagem e runtime, orquestrados via Docker Compose.*

Cada serviço tem seu propósito claro:

| Serviço         | Linguagem    | Responsabilidade                                             |
| --------------- | ------------ | ------------------------------------------------------------ |
| **producer**    | Python       | Coleta dados climáticos, gera insights e envia para RabbitMQ |
| **worker**      | Go           | Consome mensagens da fila e envia registros ao backend       |
| **backend**     | NestJS (TS)  | Autenticação, APIs REST, IA, exportações e persistência      |
| **frontend**    | React + Vite | UI administrativa, gráficos, insights e login                |
| **RabbitMQ**    | —            | Message Broker (orientação a eventos)                        |
| **MongoDB**     | —            | Armazenamento dos registros de clima e insights              |
| **Ollama / HF** | —            | Execução de modelos de IA locais                             |

---

# 🧬 Arquitetura Geral

```
desafio-gdash-2025-02/
├─ backend/              # NestJS + TypeScript -> autenticação e endpoints
├─ frontend/             # React + Vite + Tailwind + shadcn -> cliente
├─ producer/             # Python -> coleta clima e IA -> publica no RabbitMQ
├─ worker/               # GO + consumer RabbitMQ -> POST para NestJS
├─ infra/                # docker-compose.yml, scripts, README infra
└─ README.md
```

A arquitetura é dividida em **4 camadas**:

### 1️⃣ Coleta e Análise (Python)

* Coleta dados reais (Open-Meteo)
* Normaliza JSON de clima
* Aplica IA para gerar insights
* Publica mensagens na fila (`weather.queue`)

### 2️⃣ Orquestração e Mensageria (RabbitMQ)

* Desacopla todo o sistema
* Permite escalabilidade separada dos serviços
* Suporta retries e consumo eficiente

### 3️⃣ Processamento (Worker em Go)

* Consome mensagens clima+insights
* Faz transformações/resiliência
* Envia para a API NestJS via HTTP

### 4️⃣ API + Persistência (NestJS + MongoDB)

* Armazena logs de clima
* Exibe insights de IA
* Exporta CSV/XLSX
* Sistema de usuários + autenticação
* Documentação Swagger

### 5️⃣ Camada de Visualização (Frontend)

* Dashboard climático
* Gráficos
* Tabela de logs
* Visualização dos insights gerados
* Login de administrador

---

# 🔄 Pipeline de Dados (Fluxo Completo)

```
Python (producer)
    ↓ coleta & IA
RabbitMQ (fila)
    ↓ eventos
Go (worker)
    ↓ entrega garantida
NestJS API
    ↓ persistência
MongoDB
    ↓ consulta
Frontend (React)
```

1. **Python** coleta tempo (lat/lon) da Open-Meteo
2. Python gera insights automáticos via IA (HuggingFace ou Ollama)
3. Python envia mensagem completa → **RabbitMQ**
4. **Go worker** consome fila
5. Worker envia via **POST** para NestJS
6. NestJS salva no **MongoDB**
7. Frontend consome via REST e exibe:

* logs
* gráficos
* insights
* exportações
* autenticação

---

# 🤖 Como os Insights de IA São Gerados

### 🔍 Geração ocorre no *Producer* (Python)

Quando o producer coleta os dados de clima, ele dispara:

1. **Normalização do JSON**
2. **Detecção de tendência** (análise temporal)
3. **Prompt automático**
4. **Inferência de IA (modelo local)**
5. **Criação de insights**, como:

* tendência de temperatura
* alertas (“alta chance de chuva”)
* resumo natural do clima
* classificação do dia
* pontuação de conforto climático (0–100)

Esses insights são enviados com o payload da mensagem para o RabbitMQ → Go → API → Mongo → Frontend.

### 🎨 Exibição no Frontend

No frontend (admin):

* Cards de insights
* Lista auditável
* Último insight gerado
* Histórico completo
* Resumo AI contextual

---

# ⚙️ Principais Decisões Técnicas

### 1️⃣ **Arquitetura de Microserviços Poliglota**

A escolha por múltiplas linguagens foi intencional:

* **Python**: melhor ecossistema para ciência de dados e IA
* **Go**: ideal para consumidores de fila, performance e concorrência
* **NestJS**: ótimo para APIs bem estruturadas e com tipagem
* **React**: UI moderna

### 2️⃣ **Mensageria via RabbitMQ**

Garantias importantes:

* entrega ordenada
* retry
* desacoplamento total
* resiliência entre serviços

### 3️⃣ **Monorepo**

Organiza melhor o projeto:

* um único controle de versão
* diretórios independentes
* docker-compose orquestra tudo

### 4️⃣ **IA local com Ollama/HuggingFace**

Motivações:

* Sem custos de API
* Execução offline
* Baixa latência
* Controle total dos modelos

### 5️⃣ **MongoDB**

Motivos:

* Documentos flexíveis para logs meteorológicos
* Suporte nativo para dados sem estrutura rígida
* Fácil integração com NestJS

### 6️⃣ **Exportações CSV/XLSX**

Permite análise externa (Excel, BI etc.).

---

# 🚀 Como Executar o Projeto

### 1. Clone o repositório

```bash
git clone https://github.com/seuuser/desafio-gdash-2025-02.git
cd desafio-gdash-2025-02/infra
```

### 2. Copie o arquivo de ambiente

```bash
cp .env.example .env
```

### 3. Suba o ecossistema completo

```bash
docker-compose up --build
```

---

# 📍 Endpoints Principais

| Serviço              | URL                                                              |
| -------------------- | ---------------------------------------------------------------- |
| **Frontend**         | [http://localhost:5173](http://localhost:5173)                   |
| **Backend API**      | [http://localhost:3000/api](http://localhost:3000/api)           |
| **Swagger**          | [http://localhost:3000/api/docs](http://localhost:3000/api/docs) |
| **Ollama Agent API** | [http://localhost:8000/docs](http://localhost:8000/docs)         |
| **RabbitMQ UI**      | [http://localhost:15672](http://localhost:15672)                 |
| **MongoDB**          | localhost:27017                                                  |

---

# 🧪 Testes e Verificações

* Verificar se o worker consome mensagens
* Verificar logs no RabbitMQ
* Testar exportações
* Validar insights gerados
* Abrir Swagger e testar endpoints

---

# 🖥️ Requisitos da Máquina (Testado)

Ambiente validado em:

* **Ubuntu 24.04**
* **Intel i7-1165G7**
* **24GB RAM**
* **256GB SSD**
* Suporta bem todos os serviços simultaneamente

---