# 🌦️ GDASH - Sistema de Monitoramento Climático com IA

Sistema full-stack de monitoramento climático em tempo real com geração de insights inteligentes usando IA, desenvolvido como parte do desafio técnico da GDASH.

## 🎯 Visão Geral

Este projeto implementa uma arquitetura moderna e escalável para coleta, processamento e visualização de dados climáticos, integrando múltiplas tecnologias:

- **Python** - Coleta periódica de dados climáticos (Open-Meteo API)
- **Go** - Worker assíncrono para processamento de mensagens
- **NestJS** - API RESTful robusta com TypeScript
- **React + Vite** - Dashboard moderno e interativo
- **MongoDB** - Banco de dados NoSQL para armazenamento
- **RabbitMQ** - Message broker para comunicação assíncrona
- **Redis** - Cache para otimização de performance
- **IA/ML** - Serviço Python para geração de insights inteligentes

## 🏗️ Arquitetura

```
┌─────────────┐      ┌──────────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│   Python    │─────▶│ Message      │─────▶│   Go     │─────▶│  NestJS  │─────▶│  React   │
│  Collector  │      │   Broker     │      │  Worker  │      │   API    │      │Frontend  │
│             │      │ (RabbitMQ)   │      │          │      │          │      │          │
└─────────────┘      └──────────────┘      └──────────┘      └──────────┘      └──────────┘
     │                      │                     │                  │                  │
     │                      │                     │                  │                  │
     └──────────────────────┴─────────────────────┴──────────────────┴──────────────────┘
                                                      │
                                                      ▼
                                               ┌──────────┐
                                               │ MongoDB  │
                                               │          │
                                               └──────────┘
                                                      │
                                                      ▼
                                               ┌──────────┐
                                               │   Redis  │
                                               │  (Cache) │
                                               └──────────┘
                                                      │
                                                      ▼
                                               ┌──────────┐
                                               │   AI     │
                                               │ Service  │
                                               └──────────┘
```

## ✨ Funcionalidades

### 🔄 Pipeline de Dados
- Coleta automática de dados climáticos a cada hora
- Processamento assíncrono via message broker
- Armazenamento persistente no MongoDB
- Cache inteligente com Redis

### 📊 Dashboard Interativo
- Visualização em tempo real de dados climáticos
- Gráficos interativos (temperatura, umidade, precipitação)
- Tabelas com filtros e ordenação
- Exportação de dados (CSV, XLSX)
- Modo escuro (Dark Mode)

### 🤖 Insights de IA
- Análise preditiva de tendências climáticas
- Detecção de anomalias
- Classificação de condições climáticas
- Recomendações contextuais
- Comparações com períodos históricos

### 👥 Gestão de Usuários
- Autenticação JWT com refresh tokens
- CRUD completo de usuários
- Controle de acesso baseado em roles
- Usuário padrão pré-configurado

### 🔌 Integração com APIs Externas
- Consumo de APIs públicas com paginação
- Endpoints para exploração de dados externos
- Cache de respostas para otimização

## 🚀 Como Executar

### Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- Git

### Execução Rápida (Docker Compose)

1. **Clone o repositório**
```bash
git clone <repository-url>
cd desafio-gdash-2025-02
```

2. **Configure as variáveis de ambiente**
```bash
cp env.example .env
# Edite o .env conforme necessário
```

3. **Inicie todos os serviços**
```bash
docker compose up -d
```

4. **Aguarde os serviços iniciarem**
```bash
docker compose logs -f
```

### URLs Principais

- **Frontend**: http://localhost:5173
- **API**: http://localhost:3000
- **API Docs (Swagger)**: http://localhost:3000/api/docs
- **RabbitMQ Management**: http://localhost:15672
  - Usuário: `admin` / Senha: `admin123`
- **MongoDB**: mongodb://localhost:27017
- **Grafana** (opcional): http://localhost:3001
  - Usuário: `admin` / Senha: `admin123`

### Credenciais Padrão

**Usuário Administrador:**
- Email: `admin@gdash.com`
- Senha: `admin123`

## 📁 Estrutura do Projeto

```
desafio-gdash-2025-02/
├── services/
│   ├── python-collector/    # Serviço Python para coleta de dados
│   ├── go-worker/            # Worker Go para processamento
│   ├── nestjs-api/           # API NestJS
│   ├── react-frontend/       # Frontend React
│   └── python-ai-service/    # Serviço de IA para insights
├── monitoring/               # Configurações de monitoramento
│   ├── prometheus.yml
│   └── grafana/
├── docker-compose.yml        # Orquestração de serviços
├── env.example              # Exemplo de variáveis de ambiente
└── README.md                # Este arquivo
```

## 🛠️ Desenvolvimento

### Executar Serviços Individualmente

#### Python Collector
```bash
cd services/python-collector
pip install -r requirements.txt
python main.py
```

#### Go Worker
```bash
cd services/go-worker
go mod download
go run cmd/main.go
```

#### NestJS API
```bash
cd services/nestjs-api
npm install
npm run start:dev
```

#### React Frontend
```bash
cd services/react-frontend
npm install
npm run dev
```

### Variáveis de Ambiente

Consulte o arquivo `env.example` para todas as variáveis disponíveis. Principais:

- `LATITUDE` / `LONGITUDE`: Coordenadas para coleta de dados
- `COLLECT_INTERVAL`: Intervalo de coleta em segundos (padrão: 3600 = 1 hora)
- `JWT_SECRET`: Chave secreta para tokens JWT
- `MONGO_*`: Configurações do MongoDB
- `RABBITMQ_*`: Configurações do RabbitMQ

## 🧪 Testes

```bash
# Testes do backend
cd services/nestjs-api
npm run test
npm run test:e2e

# Testes do frontend
cd services/react-frontend
npm run test

# Testes do Python
cd services/python-collector
pytest

# Testes do Go
cd services/go-worker
go test ./...
```

## 📊 Monitoramento

O projeto inclui configurações para:

- **Prometheus**: Métricas de performance
- **Grafana**: Dashboards de monitoramento
- **Health Checks**: Endpoints em todos os serviços

## 🎥 Vídeo Explicativo

O vídeo explicativo será gravado e publicado no YouTube (não listado).

**Conteúdo do vídeo (máximo 5 minutos):**
1. Arquitetura geral da aplicação
2. Pipeline de dados (Python → RabbitMQ → Go → NestJS → Frontend)
3. Como os insights de IA são gerados e exibidos
4. Principais decisões técnicas
5. Demonstração rápida da aplicação rodando via Docker Compose

**Link do vídeo:** https://youtu.be/hGazyN1wTNM

## 📚 Documentação Adicional

### Documentação Principal
- [Especificações Técnicas](./PROMPT_TECNICO.md) - Especificações detalhadas do desafio
- [Guia de Implementação](./IMPLEMENTATION_GUIDE.md) - Guia rápido de implementação
- [Diferenciais Técnicos](./DIFFERENTIATORS.md) - Diferenciais implementados
- [Início Rápido](./QUICK_START.md) - Guia rápido para começar

### Documentação de Fases
- [Fase 1: NestJS API](./FASE1_NESTJS_COMPLETA.md) - Documentação completa da Fase 1
- [Fase 2: React Frontend](./FASE2_REACT_COMPLETA.md) - Documentação completa da Fase 2
- [Fase 3: Python AI Service](./FASE3_PYTHON_AI_COMPLETA.md) - Documentação completa da Fase 3

### Status e Entrega
- [Status Final do Projeto](./STATUS_PROJETO_FINAL.md) - Status atual do projeto
- [Entrega Final](./ENTREGA_FINAL.md) - Documento de entrega
- [Checklist de Entrega](./CHECKLIST_ENTREGA.md) - Checklist completo
- [Projeto Completo](./PROJETO_COMPLETO.md) - Resumo consolidado

## 🔐 Segurança

- Autenticação JWT com refresh tokens
- Validação de entrada em todos os endpoints
- Rate limiting para proteção contra abuso
- CORS configurado adequadamente
- Senhas hasheadas com bcrypt
- Variáveis sensíveis em `.env` (não commitadas)

## 🚧 Diferenciais Técnicos

1. **Arquitetura Escalável**: Serviços desacoplados e stateless
2. **Resiliência**: Circuit breakers, retry com backoff, dead letter queues
3. **Observabilidade**: Logs estruturados, métricas Prometheus, health checks
4. **Performance**: Cache Redis, paginação eficiente, lazy loading
5. **IA Avançada**: Análise preditiva, detecção de anomalias, insights contextuais
6. **UX Premium**: Dashboard interativo, animações, dark mode
7. **Qualidade de Código**: TypeScript strict mode, testes automatizados, CI/CD

## 📝 Notas de Implementação

- Todos os nomes de endpoints, coleções e estruturas podem ser adaptados conforme necessário
- O foco está na funcionalidade e qualidade da solução, não apenas em seguir exemplos literais
- A solução foi projetada pensando em produção e escalabilidade

## 🤝 Contribuindo

Este é um projeto de desafio técnico. Para melhorias ou sugestões, abra uma issue ou pull request.

## 📄 Licença

Este projeto foi desenvolvido como parte de um desafio técnico.

---

**Desenvolvido com ❤️ para a GDASH**


