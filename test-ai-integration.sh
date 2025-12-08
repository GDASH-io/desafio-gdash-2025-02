#!/bin/bash
# Script de teste para a integração com Google Gemini AI
# Execute: bash test-ai-integration.sh

set -e

echo "🤖 Teste de Integração com Google Gemini AI"
echo "=========================================="
echo ""

# Verificar se o backend está rodando
echo "1️⃣  Verificando se o backend está ativo..."
if curl -s http://localhost:3000/api/weather/logs > /dev/null; then
    echo "✅ Backend está rodando em http://localhost:3000"
else
    echo "❌ Backend não está acessível. Execute: docker compose up -d"
    exit 1
fi

# Login
echo ""
echo "2️⃣  Fazendo login como admin..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"123456"}')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
    echo "❌ Falha no login. Verifique as credenciais."
    echo "Resposta: $LOGIN_RESPONSE"
    exit 1
fi

echo "✅ Login bem-sucedido"
echo "Token: ${TOKEN:0:30}..."

# Verificar dados meteorológicos
echo ""
echo "3️⃣  Verificando dados meteorológicos disponíveis..."
WEATHER_COUNT=$(curl -s "http://localhost:3000/api/weather/logs?page=1&size=1" | jq '. | length')
echo "📊 Total de registros: $WEATHER_COUNT"

if [ "$WEATHER_COUNT" -eq "0" ]; then
    echo "⚠️  Nenhum dado meteorológico encontrado. Execute o collector primeiro."
    echo "   docker compose up -d collector"
fi

# Tentar gerar insight
echo ""
echo "4️⃣  Tentando gerar insight AI..."
AI_RESPONSE=$(curl -s -X POST "http://localhost:3000/api/ai/insights/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

# Verificar se há erro
if echo "$AI_RESPONSE" | jq -e '.statusCode' > /dev/null 2>&1; then
    ERROR_MSG=$(echo "$AI_RESPONSE" | jq -r '.message')
    echo "⚠️  $ERROR_MSG"
    
    if echo "$ERROR_MSG" | grep -i "GEMINI_API_KEY" > /dev/null; then
        echo ""
        echo "🔑 Para habilitar a IA, configure sua API Key:"
        echo "   1. Acesse: https://makersuite.google.com/app/apikey"
        echo "   2. Crie uma API Key"
        echo "   3. Adicione no .env: GEMINI_API_KEY=sua_chave_aqui"
        echo "   4. Reinicie: docker compose restart backend"
    fi
else
    echo "✅ Insight gerado com sucesso!"
    echo ""
    echo "Título: $(echo "$AI_RESPONSE" | jq -r '.title')"
    echo "Tipo: $(echo "$AI_RESPONSE" | jq -r '.type')"
    echo "Data: $(echo "$AI_RESPONSE" | jq -r '.generatedAt')"
    echo ""
    echo "📝 Conteúdo do Insight:"
    echo "----------------------------------------"
    echo "$AI_RESPONSE" | jq -r '.content'
    echo "----------------------------------------"
fi

# Listar insights existentes
echo ""
echo "5️⃣  Listando insights existentes..."
INSIGHTS=$(curl -s "http://localhost:3000/api/ai/insights?limit=5" \
  -H "Authorization: Bearer $TOKEN")

INSIGHTS_COUNT=$(echo "$INSIGHTS" | jq '. | length')
echo "📚 Total de insights salvos: $INSIGHTS_COUNT"

if [ "$INSIGHTS_COUNT" -gt "0" ]; then
    echo ""
    echo "Últimos insights:"
    echo "$INSIGHTS" | jq -r '.[] | "  - \(.type) | \(.title) | \(.generatedAt)"'
fi

echo ""
echo "✨ Teste concluído!"
echo ""
echo "📖 Para mais informações, consulte: AI_INTEGRATION.md"
