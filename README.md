# GDASH Weather Monitoring System

Sistema full-stack de monitoramento climático desenvolvido com arquitetura de microserviços, integrando múltiplas linguagens de programação e tecnologias modernas de desenvolvimento web.

## Visão Geral

O GDASH Weather Monitoring System é uma aplicação empresarial projetada para coletar, processar e visualizar dados meteorológicos em tempo real. O sistema implementa um pipeline de dados completo, desde a coleta automatizada até a apresentação de insights analíticos baseados em inteligência artificial.

Este projeto foi desenvolvido como resposta ao desafio técnico do processo seletivo GDASH 2025/02, demonstrando competências em integração de sistemas, arquitetura distribuída, processamento assíncrono e desenvolvimento full-stack moderno.

## Demonstração

### Vídeo de Apresentação

[Link do vídeo explicativo](https://youtu.be/AmSwgdjwUBs)

### Capturas de Tela

#### Dashboard Principal
![Dashboard Principal](./docs/images/dashboard.png)

#### Insights
![Insights de IA](./docs/images/insights.png)

#### Gráficos de Temperatura
![Gráficos](./docs/images/charts.png)

#### Autenticação
![Login](./docs/images/login.png)

## Arquitetura do Sistema

### Diagrama de Arquitetura

![Login](./docs/images/diagram.png)

### Fluxo de Dados

1. **Coleta de Dados**: Serviço Python realiza requisições HTTP para a API Open-Meteo a cada 60 minutos
2. **Enfileiramento**: Dados normalizados são publicados como mensagens JSON no RabbitMQ
3. **Processamento**: Worker Go consome mensagens, valida e realiza retry em caso de falha
4. **Persistência**: API NestJS recebe e armazena os dados no MongoDB
5. **Análise**: Sistema gera insights baseados em análise estatística e regras de negócio
6. **Visualização**: Frontend React consome a API e apresenta dados através de dashboard interativo

## Stack Tecnológica

### Backend

| Tecnologia | Versão | Função |
|------------|--------|--------|
| NestJS | 11.0.1 | Framework backend, API RESTful |
| TypeScript | 5.9.3 | Linguagem de programação (backend) |
| MongoDB | 7.0 | Banco de dados NoSQL |
| Mongoose | 8.0.0 | ODM para MongoDB |
| Passport JWT | 4.0.1 | Autenticação e autorização |
| Class Validator | 0.14.3 | Validação de DTOs |

### Frontend

| Tecnologia | Versão | Função |
|------------|--------|--------|
| React | 19.2.0 | Biblioteca UI |
| Vite | 7.2.4 | Build tool e dev server |
| TypeScript | 5.9.3 | Linguagem de programação (frontend) |
| Tailwind CSS | 4.1.17 | Framework CSS utility-first |
| shadcn/ui | Latest | Componentes UI |
| TanStack Query | 5.90.12 | Gerenciamento de estado servidor |
| React Router | 7.10.0 | Roteamento SPA |
| Recharts | 2.15.4 | Biblioteca de gráficos |
| Zod | 4.1.13 | Validação de schemas |

### Serviços Auxiliares

| Tecnologia | Versão | Função |
|------------|--------|--------|
| Python | 3.11 | Coleta de dados climáticos |
| Go | 1.21 | Worker de processamento de fila |
| RabbitMQ | 3.12 | Message broker |
| Docker | Latest | Containerização |
| Docker Compose | 3.8 | Orquestração de containers |

### Bibliotecas Python

- `requests`: Cliente HTTP
- `pika`: Cliente RabbitMQ
- `schedule`: Agendamento de tarefas
- `python-dotenv`: Gerenciamento de variáveis de ambiente

### Bibliotecas Go

- `github.com/rabbitmq/amqp091-go`: Cliente AMQP para RabbitMQ
- `github.com/joho/godotenv`: Carregamento de variáveis de ambiente


## Funcionalidades Implementadas

### Coleta de Dados Climáticos

- Integração com Open-Meteo API para dados meteorológicos reais
- Coleta automatizada em intervalos configuráveis (padrão: 60 minutos)
- Extração de métricas: temperatura, umidade, precipitação, velocidade do vento, código de condição climática
- Normalização e estruturação de dados em formato JSON padronizado
- Sistema de logging detalhado para monitoramento de coletas

### Processamento Assíncrono

- Message broker RabbitMQ com filas duráveis
- Worker Go com consumo assíncrono de mensagens
- Implementação de retry automático com backoff exponencial
- Validação de dados antes do envio para API
- Tratamento robusto de erros e dead letter queue
- Confirmação de mensagens (ack/nack) garantindo entrega

### API RESTful

- Arquitetura em camadas (Controllers, Services, Schemas)
- Autenticação JWT com tokens de longa duração
- Validação automática de DTOs com class-validator
- Tratamento global de exceções
- Logging de requisições via interceptors
- Health checks para monitoramento
- CORS configurado para desenvolvimento e produção

### Sistema de Insights de IA

O sistema implementa análise inteligente de dados climáticos baseada em algoritmos estatísticos e regras de negócio:

#### Análise de Tendências
- Comparação de médias entre períodos recentes e históricos
- Detecção de tendências de aquecimento ou resfriamento
- Classificação: estável, em elevação, em queda

#### Pontuação de Conforto Climático
- Cálculo de score de conforto (0-100)
- Baseado em temperatura ideal (23°C) e umidade ideal (50%)
- Penalizações por desvios da zona de conforto

#### Sistema de Alertas Inteligentes
- Calor extremo (temperatura > 35°C)
- Frio intenso (temperatura < 10°C)
- Alta umidade (> 80%)
- Baixa umidade (< 30%)
- Alertas de tendências

#### Resumo Textual Automatizado
- Geração de texto descritivo dos últimos 3 dias
- Classificação climática: agradável, quente, frio
- Análise de médias de temperatura e umidade

### Exportação de Dados

- Exportação em formato CSV (Comma-Separated Values)
- Exportação em formato XLSX (Microsoft Excel)
- Dados incluem todas as métricas coletadas
- Download direto via endpoints REST protegidos

### Interface de Usuário

#### Dashboard de Clima
- Cards de métricas atuais (temperatura, umidade, vento)
- Gráficos de séries temporais com Recharts
- Tabela histórica com paginação
- Painel de alertas e insights de IA
- Score de conforto visual
- Filtros de período e localização
- Seletor de unidade de temperatura (Celsius/Fahrenheit)

#### Gerenciamento de Usuários
- Tela de login com validação
- Cadastro de novos usuários
- Perfil do usuário logado
- CRUD completo de usuários (admin)
- Proteção de rotas com autenticação

#### Experiência do Usuário
- Design responsivo para desktop e mobile
- Componentes acessíveis do shadcn/ui
- Feedback visual (loading, toasts, erros)
- Temas consistentes com Tailwind CSS

### Qualidade e Testes

- Testes unitários em serviços críticos (Jest)
- Testes E2E para fluxos principais (auth, weather)
- Testes do worker Go (go test)
- Testes do collector Python (pytest)
- Pipeline CI/CD com GitHub Actions
- Linting e formatação automática (ESLint, Prettier)

### Infraestrutura

- Containerização completa com Docker
- Orquestração com Docker Compose
- Health checks para todos os serviços
- Volumes persistentes para MongoDB e RabbitMQ
- Rede isolada para comunicação entre containers
- Variáveis de ambiente centralizadas
- Rebuild otimizado com cache de camadas

## Instalação e Execução

### Pré-requisitos

- Docker versão 20.10 ou superior
- Docker Compose versão 2.0 ou superior
- Mínimo 4GB RAM disponível
- Portas 3000, 3001, 5672, 15672, 27017 disponíveis

### Inicialização Completa

Execute o comando abaixo para iniciar todos os serviços:

```bash
docker-compose up --build -d
```

O sistema iniciará os seguintes containers:

1. MongoDB (banco de dados)
2. RabbitMQ (message broker)
3. API NestJS (backend)
4. Frontend React (interface)
5. Weather Collector Python (coleta de dados)
6. Worker Go (processamento de fila)

### Verificação de Status

Verifique se todos os containers estão em execução:

```bash
docker-compose ps
```

Saída esperada:

```
NAME                    STATUS      PORTS
gdash-api               Up          0.0.0.0:3000->3000/tcp
gdash-frontend          Up          0.0.0.0:3001->3001/tcp
gdash-mongodb           Up (healthy) 0.0.0.0:27017->27017/tcp
gdash-rabbitmq          Up (healthy) 0.0.0.0:5672->5672/tcp, 0.0.0.0:15672->15672/tcp
gdash-weather-collector Up
gdash-worker            Up
```

### Acesso aos Serviços

| Serviço | URL | Credenciais |
|---------|-----|-------------|
| Frontend | http://localhost:3001 | admin@gdash.com / 123456 |
| API Backend | http://localhost:3000 | - |
| API Documentation (Swagger) | http://localhost:3000/api | - |
| RabbitMQ Management | http://localhost:15672 | admin / admin123 |
| MongoDB | localhost:27017 | admin / admin123 |

### Parada dos Serviços

Para parar todos os containers mantendo os dados:

```bash
docker-compose down
```

Para parar e remover volumes (apaga dados):

```bash
docker-compose down -v
```

### Visualização de Logs

Logs de todos os serviços:

```bash
docker-compose logs -f
```

Logs de um serviço específico:

```bash
docker-compose logs -f api-nestjs
docker-compose logs -f weather-collector
docker-compose logs -f worker-go
docker-compose logs -f frontend
```

### Rebuild de Serviço Individual

Para reconstruir apenas um serviço após alterações:

```bash
docker-compose up --build -d <nome-do-serviço>
```

Exemplos:

```bash
docker-compose up --build -d api-nestjs
docker-compose up --build -d frontend
```

## API Reference

### Autenticação

#### POST /api/auth/login

Realiza autenticação de usuário e retorna token JWT.

**Request:**

```json
{
  "email": "admin@gdash.com",
  "password": "123456"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@gdash.com",
    "name": "Admin User"
  }
}
```

### Usuários

Todos os endpoints de usuários requerem autenticação via header `Authorization: Bearer <token>`.

#### GET /api/users

Lista todos os usuários cadastrados.

**Response:**

```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@gdash.com",
    "name": "Admin User",
    "createdAt": "2025-12-01T10:00:00.000Z"
  }
]
```

#### POST /api/users

Cria um novo usuário.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "senha123",
  "name": "Novo Usuário"
}
```

#### GET /api/users/:id

Busca usuário por ID.

#### PUT /api/users/:id

Atualiza dados do usuário.

#### DELETE /api/users/:id

Remove usuário do sistema.

### Dados Climáticos

#### POST /api/weather/logs

Cria novo registro climático (endpoint público usado pelo worker).

**Request:**

```json
{
  "location": "São Paulo",
  "latitude": -23.5505,
  "longitude": -46.6333,
  "timestamp": "2025-12-07T14:00:00Z",
  "temperature": 28.5,
  "apparent_temperature": 30.2,
  "humidity": 65,
  "precipitation": 0,
  "rain": 0,
  "weather_code": 1,
  "wind_speed": 12.5,
  "wind_direction": 180
}
```

#### GET /api/weather/logs

Lista registros climáticos com paginação.

**Query Parameters:**

- `page` (opcional): Número da página (padrão: 1)
- `limit` (opcional): Itens por página (padrão: 10, máx: 100)

**Response:**

```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 10,
    "totalItems": 100,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

#### GET /api/weather/latest

Retorna o registro climático mais recente.

**Response:**

```json
{
  "id": "507f1f77bcf86cd799439011",
  "location": "São Paulo",
  "temperature": 28.5,
  "humidity": 65,
  "timestamp": "2025-12-07T14:00:00.000Z",
  ...
}
```

#### GET /api/weather/insights

Retorna análise e insights de IA baseados nos últimos 3 dias.

**Response:**

```json
{
  "summary": "Nos últimos 3 dias, a temperatura média foi de 27.8°C, com umidade média de 68%. Clima agradável. Temperatura estável.",
  "averageTemperature": 27.8,
  "averageHumidity": 68,
  "maxTemperature": 32.1,
  "minTemperature": 22.5,
  "trend": "stable",
  "comfortScore": 85,
  "alerts": [
    "Alta umidade"
  ],
  "totalRecords": 72
}
```

#### GET /api/weather/export/csv

Exporta dados climáticos em formato CSV.

**Response:** Arquivo CSV com todos os registros.

#### GET /api/weather/export/xlsx

Exporta dados climáticos em formato Excel.

**Response:** Arquivo XLSX com todos os registros.

## Configuração Avançada

### Variáveis de Ambiente

#### API NestJS

```env
PORT=3000
MONGODB_URI=mongodb://admin:admin123@mongodb:27017/gdash?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
DEFAULT_USER_EMAIL=admin@gdash.com
DEFAULT_USER_PASSWORD=123456
DEFAULT_USER_NAME=Admin User
```

#### Frontend React

```env
VITE_API_URL=http://localhost:3000
```

#### Weather Collector Python

```env
LATITUDE=-23.5505
LONGITUDE=-46.6333
LOCATION_NAME=São Paulo
RABBITMQ_HOST=rabbitmq
RABBITMQ_PORT=5672
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=admin123
RABBITMQ_QUEUE=weather_data
COLLECTION_INTERVAL=60
```

#### Worker Go

```env
RABBITMQ_HOST=rabbitmq
RABBITMQ_PORT=5672
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=admin123
RABBITMQ_QUEUE=weather_data
API_URL=http://api-nestjs:3000
API_ENDPOINT=/api/weather/logs
MAX_RETRIES=3
RETRY_DELAY_SECONDS=5
```

### Personalização de Localização

Para monitorar outra cidade, edite as coordenadas no `docker-compose.yml`:

```yaml
weather-collector:
  environment:
    LATITUDE: -22.9068  # Rio de Janeiro
    LONGITUDE: -43.1729
    LOCATION_NAME: Rio de Janeiro
```

Coordenadas de algumas cidades brasileiras:

| Cidade | Latitude | Longitude |
|--------|----------|-----------|
| São Paulo | -23.5505 | -46.6333 |
| Rio de Janeiro | -22.9068 | -43.1729 |
| Brasília | -15.7942 | -47.8822 |
| Belo Horizonte | -19.9167 | -43.9345 |
| Porto Alegre | -30.0346 | -51.2177 |
| Curitiba | -25.4284 | -49.2733 |

### Ajuste de Intervalo de Coleta

Altere a frequência de coleta de dados (em minutos):

```yaml
weather-collector:
  environment:
    COLLECTION_INTERVAL: 30  # Coleta a cada 30 minutos
```

## Troubleshooting

### Containers não iniciam

Verifique se as portas estão disponíveis:

```bash
netstat -ano | findstr "3000 3001 5672 27017 15672"
```

### Erro de conexão com MongoDB

Aguarde o health check do MongoDB:

```bash
docker-compose logs mongodb
```

Reinicie o serviço da API:

```bash
docker-compose restart api-nestjs
```

### RabbitMQ não conecta

Verifique se o RabbitMQ está healthy:

```bash
docker-compose ps rabbitmq
```

Acesse o management console: http://localhost:15672

### Worker Go não processa mensagens

Verifique logs do worker:

```bash
docker-compose logs worker-go
```

Verifique se há mensagens na fila via RabbitMQ Management.

### Frontend não carrega dados

Verifique configuração da API URL:

```bash
docker-compose logs frontend
```

Teste a API diretamente:

```bash
curl http://localhost:3000/api/weather/latest
```

### Resetar completamente o sistema

```bash
docker-compose down -v
docker system prune -a --volumes
docker-compose up --build -d
```

## Testes

### Executar Testes da API

```bash
cd api-nestjs
npm run test              # Testes unitários
npm run test:cov          # Com cobertura
npm run test:e2e          # Testes E2E
```

### Executar Testes do Worker Go

```bash
cd worker-go
go test -v
```

### Executar Testes do Collector Python

```bash
cd weather-collector-python
pytest test_collector.py -v
```

## CI/CD

O projeto possui pipeline configurado no GitHub Actions (`.github/workflows/ci.yml`) que executa:

- Lint de código TypeScript
- Testes unitários
- Testes E2E
- Build de containers Docker

## Considerações de Segurança

### Produção

Para deploy em produção, altere as seguintes configurações:

1. **JWT Secret**: Gere um secret forte

```bash
openssl rand -base64 32
```

2. **Credenciais MongoDB**: Altere usuário e senha padrão

3. **Credenciais RabbitMQ**: Altere credenciais padrão

4. **CORS**: Configure origins específicos no `main.ts`

5. **HTTPS**: Configure certificados SSL/TLS

6. **Rate Limiting**: Implemente limitação de requisições

## Comparação com Requisitos do Desafio

| Requisito | Status | Implementação |
|-----------|--------|---------------|
| Coleta de dados climáticos | Completo | Open-Meteo API via Python |
| Envio para fila | Completo | RabbitMQ com filas duráveis |
| Worker Go consumindo fila | Completo | Com retry e validação |
| API NestJS | Completo | TypeScript, MongoDB, JWT |
| Frontend React + Vite + Tailwind | Completo | Com shadcn/ui |
| Insights de IA | Completo | Análise estatística avançada |
| CRUD Usuários | Completo | Com autenticação JWT |
| Exportação CSV/XLSX | Completo | Endpoints dedicados |
| Docker Compose | Completo | 6 serviços orquestrados |
| Testes | Completo | Unitários e E2E |
| Logs | Completo | Por serviço |
| CI/CD | Completo | GitHub Actions |
| Documentação | Completo | README completo |

## Recursos Adicionais

- Sistema de logs estruturado em todos os serviços
- Health checks para monitoramento
- Retry automático em falhas de comunicação
- Validação de dados em todas as camadas
- Tratamento de erros robusto
- Interface responsiva e acessível
- Filtros avançados no dashboard
- Seleção de unidade de temperatura
- Paginação eficiente
- Context API para estado global

## Licença

Este projeto foi desenvolvido exclusivamente para fins de avaliação técnica no processo seletivo GDASH 2025/02.

## Autor

Vitor Hugo Antunes

Desenvolvido em Dezembro de 2025
