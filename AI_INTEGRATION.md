# 🤖 Integração com Google Gemini AI

Este projeto integra **Google Gemini AI** para gerar insights meteorológicos automatizados sobre os dados coletados.

## 📋 Funcionalidades

A camada de IA oferece três formas de geração de insights:

### 1. ⚡ Geração Automática
- Acionada automaticamente a cada 10 novos registros meteorológicos inseridos
- Analisa os dados mais recentes e gera insights em tempo real
- Não requer intervenção manual

### 2. 🎯 Geração Sob Demanda
- Endpoint: `POST /api/ai/insights/generate`
- Permite gerar insights quando necessário
- Suporta filtros por data (startDate, endDate)
- Requer autenticação JWT

```bash
# Exemplo: Gerar insight dos últimos 7 dias
curl -X POST "http://localhost:3000/api/ai/insights/generate?startDate=2025-12-01&endDate=2025-12-07" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. ⏰ Geração Agendada
- **A cada 6 horas**: Analisa as últimas 24 horas de dados
- **Diariamente à meia-noite**: Gera relatório consolidado do dia anterior
- Executa automaticamente em background

## 🔧 Configuração

### 1. Obter API Key do Google Gemini

1. Acesse: https://makersuite.google.com/app/apikey
2. Faça login com sua conta Google
3. Clique em "Create API Key"
4. Copie a chave gerada

### 2. Configurar Variável de Ambiente

Edite o arquivo `.env` na raiz do projeto:

```env
# Google Gemini AI API Key
GEMINI_API_KEY=sua_chave_api_aqui
```

### 3. Reiniciar Backend

```bash
docker compose restart backend
```

## 📊 Endpoints da API

### Gerar Insight (Sob Demanda)
```http
POST /api/ai/insights/generate
Authorization: Bearer {token}
Query Params:
  - startDate (opcional): Data inicial (ISO 8601)
  - endDate (opcional): Data final (ISO 8601)
```

### Listar Insights
```http
GET /api/ai/insights
Authorization: Bearer {token}
Query Params:
  - limit (opcional, padrão: 10): Número de insights a retornar
```

### Obter Insight Específico
```http
GET /api/ai/insights/:id
Authorization: Bearer {token}
```

## 📦 Schema de Insights

```typescript
{
  _id: string,
  type: 'automatic' | 'on-demand' | 'scheduled',
  title: string,
  content: string, // Análise gerada pelo Gemini
  metadata: {
    dataPoints: number,
    startDate: Date,
    endDate: Date,
    averageTemp: number,
    maxTemp: number,
    minTemp: number,
    avgHumidity: number,
    avgWindSpeed: number
  },
  generatedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🎨 O que o Gemini Analisa

O modelo Google Gemini recebe:
- Total de registros meteorológicos
- Período de análise
- Coordenadas geográficas
- Estatísticas (temperatura, umidade, vento)
- Condições climáticas mais frequentes

E gera:
1. **Análise de Tendências**: Padrões climáticos observados
2. **Insights Práticos**: Observações relevantes sobre os dados
3. **Recomendações**: Sugestões baseadas nos padrões identificados
4. **Alertas**: Identificação de condições extremas ou anormais

## 🔄 Fluxo de Geração Automática

```
Novo dado inserido
    ↓
WeatherService.create()
    ↓
Verifica contagem (múltiplo de 10?)
    ↓
AiService.generateInsight('automatic')
    ↓
Busca últimos 100 registros
    ↓
Calcula estatísticas
    ↓
Envia para Gemini
    ↓
Salva insight no banco
```

## 🛠️ Arquitetura

```
backend/src/ai/
├── schemas/
│   └── insight.schema.ts    # Schema Mongoose para insights
├── ai.service.ts             # Lógica de integração com Gemini
├── ai.controller.ts          # Endpoints REST
├── ai.scheduler.ts           # Tarefas agendadas (cron)
└── ai.module.ts              # Módulo NestJS
```

## ⚠️ Notas Importantes

1. **API Key**: Sem a `GEMINI_API_KEY` configurada, os insights não serão gerados e você verá um aviso nos logs
2. **Autenticação**: Todos os endpoints AI requerem autenticação JWT
3. **Rate Limits**: A API do Gemini possui limites de uso (consulte documentação do Google)
4. **Custo**: Verifique os custos da API Gemini em https://ai.google.dev/pricing
5. **Idioma**: Os insights são gerados em português brasileiro

## 🧪 Teste Manual

```bash
# 1. Fazer login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"123456"}' | jq -r '.token')

# 2. Gerar insight
curl -X POST "http://localhost:3000/api/ai/insights/generate" \
  -H "Authorization: Bearer $TOKEN" | jq

# 3. Listar insights
curl -X GET "http://localhost:3000/api/ai/insights?limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq
```

## 📈 Monitoramento

Logs relacionados à AI aparecem com o prefixo `[AiService]`:

```
[AiService] Google Gemini AI initialized successfully
[AiService] Generating AI insight (on-demand)...
[AiService] AI insight generated successfully (ID: ...)
```

## 🔗 Links Úteis

- [Google AI Studio](https://makersuite.google.com)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Gemini Pricing](https://ai.google.dev/pricing)
- [API Key Management](https://makersuite.google.com/app/apikey)
