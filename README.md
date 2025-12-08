# 🌦️ GDASH Weather Dashboard

> Sistema full-stack moderno para coleta, processamento e análise de dados climáticos com IA integrada

[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Go](https://img.shields.io/badge/Go-00ADD8?style=flat&logo=go&logoColor=white)](https://golang.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org/)

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Arquitetura](#-arquitetura)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação e Execução](#-instalação-e-execução)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Funcionalidades](#-funcionalidades)
- [Configuração](#-configuração)
- [Demonstração em Vídeo](#-demonstração-em-vídeo)
- [Endpoints da API](#-endpoints-da-api)
- [Decisões Técnicas](#-decisões-técnicas)

## 🎯 Sobre o Projeto

Este projeto foi desenvolvido como parte do processo seletivo **GDASH 2025/02**, uma startup focada em energia fotovoltaica compartilhada. O sistema implementa um pipeline completo de coleta, processamento e análise de dados climáticos, utilizando múltiplas linguagens e tecnologias modernas.

O dashboard permite:
- 🌡️ Monitoramento em tempo real de dados climáticos
- 🤖 Insights gerados por IA a partir dos dados coletados
- 📊 Visualização de gráficos e métricas
- 📥 Exportação de dados em CSV/XLSX
- 👥 Gerenciamento de usuários com autenticação

## 🏗️ Arquitetura

O sistema segue uma arquitetura de microsserviços com pipeline de processamento de dados:

```
┌─────────────┐     ┌──────────────┐     ┌───────────┐     ┌──────────┐     ┌──────────┐
│   Python    │────▶│   RabbitMQ   │────▶│ Go Worker │────▶│  NestJS  │────▶│ MongoDB  │
│ (Collector) │     │ (Message Q)  │     │ (Consumer)│     │   API    │     │    DB    │
└─────────────┘     └──────────────┘     └───────────┘     └──────────┘     └──────────┘
      │                                                            │                │
      │                                                            │                │
      │              ┌──────────────────────────────────────────────┘                │
      │              │                                                               │
      ▼              ▼                                                               ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                            React + Vite Frontend                                    │
│                     (Dashboard, Gráficos, Exportação)                              │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Fluxo de Dados

1. **Python API**: Coleta dados climáticos da OpenWeather API periodicamente
2. **RabbitMQ**: Gerencia a fila de mensagens com dados climáticos
3. **Go Worker**: Consome mensagens, processa e envia para a API
4. **NestJS API**: Armazena dados no MongoDB e expõe endpoints REST
5. **Frontend React**: Exibe dashboard com visualizações e insights
6. **MongoDB**: Persistência de dados climáticos e usuários

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18** com **Vite** (build tool)
- **TypeScript** para tipagem estática
- **Tailwind CSS** para estilização
- **shadcn/ui** componentes de UI
- **Recharts** para visualização de dados
- **React Router** para navegação
- **Axios** para requisições HTTP

### Backend (API)
- **NestJS** (framework Node.js)
- **TypeScript**
- **MongoDB** com Mongoose
- **JWT** para autenticação
- **Swagger** para documentação da API
- **Class Validator** para validação de dados

### Worker & Coleta
- **Go** para processamento de mensagens
- **Python 3.11** para coleta de dados
- **FastAPI** (Python) para endpoints auxiliares
- **RabbitMQ** como message broker

### DevOps
- **Docker** & **Docker Compose**
- **Nginx** para servir o frontend

### APIs Externas
- **open-meteo** (dados climáticos)

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Docker](https://docs.docker.com/get-docker/) (versão 20.10 ou superior)
- [Docker Compose](https://docs.docker.com/compose/install/) (versão 2.0 ou superior)
- [Git](https://git-scm.com/)

## 🚀 Instalação e Execução

### 1. Clone o repositório

```bash
cd GDASH
```

### 2. Execute com Docker Compose

```bash
docker-compose up --build
```

Aguarde todos os serviços iniciarem. Você verá mensagens de sucesso quando tudo estiver pronto.

### 3. Acesse a aplicação

- **Frontend**: http://localhost:5173
- **API NestJS**: http://localhost:3000
- **Documentação Swagger**: http://localhost:3000/api
- **Python API**: http://localhost:8000
- **RabbitMQ Management**: http://localhost:15672 (usuário: `guest`, senha: `guest`)

### 4. Faça login

## ✨ Funcionalidades

### 🌦️ Dashboard de Clima

- **Dados em Tempo Real**: Exibição de temperatura, umidade, velocidade do vento e condições climáticas atuais
- **Gráficos Interativos**: Visualização de temperatura e umidade ao longo do tempo
- **Insights de IA**: 
  - Análise de conforto climático (0-100)
  - Classificação automática do clima (frio, agradável, quente, chuvoso)
  - Alertas inteligentes (calor extremo, alta probabilidade de chuva)
  - Tendências de temperatura
  - Recomendações personalizadas
- **Exportação de Dados**: Download de dados históricos em CSV ou XLSX

### 👥 Gerenciamento de Usuários

- **Autenticação JWT**: Login seguro com tokens
- **CRUD Completo**: Criar, visualizar, editar e excluir usuários
- **Rotas Protegidas**: Acesso controlado às funcionalidades
- **Perfil de Usuário**: Visualização e edição de dados pessoais


## ⚙️ Configuração


## 🎥 Demonstração em Vídeo

📹 **Link do vídeo**: [YouTube (não listado)](https://youtu.be/1l_RR9fn4D0)

**O vídeo demonstra:**
- Arquitetura geral do sistema
- Pipeline de dados (Python → RabbitMQ → Go → NestJS → Frontend)
- Geração e exibição de insights de IA
- Principais decisões técnicas
- Aplicação rodando via Docker Compose


## 💡 Decisões Técnicas

### Arquitetura de Microsserviços

**Por quê?**
- Separação de responsabilidades clara
- Escalabilidade independente de cada serviço
- Facilita manutenção e testes
- Permite uso de diferentes linguagens para tarefas específicas

### Message Broker (RabbitMQ)

**Por quê?**
- Desacoplamento entre coleta e processamento
- Garantia de entrega de mensagens
- Resiliência: se o processador cair, mensagens não são perdidas
- Permite processamento assíncrono e em lote

### Go para Worker

**Por quê?**
- Alta performance para processamento de mensagens
- Baixo consumo de memória
- Concorrência nativa (goroutines)
- Ideal para workers de alta disponibilidade

### Python para Coleta

**Por quê?**
- Excelente ecossistema para APIs e manipulação de dados
- Bibliotecas robustas (requests, pandas)
- Rápido desenvolvimento de scrapers/collectors
- FastAPI para exposição de endpoints auxiliares

### NestJS para API Principal

**Por quê?**
- Arquitetura modular e escalável
- TypeScript nativo
- Injeção de dependências
- Decorators facilitam validação e documentação
- Swagger integrado

### MongoDB

**Por quê?**
- Flexibilidade de schema (dados climáticos podem variar)
- Alta performance para leitura/escrita
- Fácil escalabilidade horizontal
- JSON nativo (integração natural com JS/TS)


## 🐛 Troubleshooting

### Serviços não iniciam

```bash
# Limpar containers e volumes
docker-compose down -v

# Rebuild completo
docker-compose up --build --force-recreate
```

### Erro de conexão com MongoDB

Verifique se o health check está passando:
```bash
docker-compose logs mongo
```

### RabbitMQ não conecta

Acesse o management: http://localhost:15672 e verifique se está rodando.

## 📝 Licença

Este projeto foi desenvolvido para o processo seletivo GDASH 2025/02.

## 👨‍💻 Autor

**Nicolas dos Santos Lira**
- GitHub: [@NicolasDSLira](https://github.com/NicolasDSLira)
- LinkedIn: [Seu Nome](https://linkedin.com/in/nicolas-lira-4a704b21b)
- Email: nicolasdslira@gmail.com

---

Desenvolvido por Nicolas para o processo seletivo **GDASH 2025/02**