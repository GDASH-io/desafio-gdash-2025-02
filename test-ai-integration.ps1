# Script de teste para a integração com Google Gemini AI
# Execute: .\test-ai-integration.ps1

Write-Host "[AI TEST] Teste de Integracao com Google Gemini AI" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se o backend está rodando
Write-Host "[1] Verificando se o backend esta ativo..." -ForegroundColor Yellow
try {
    $null = Invoke-RestMethod -Uri "http://localhost:3000/api/weather/logs?page=1&size=1" -Method GET -ErrorAction Stop
    Write-Host "✅ Backend está rodando em http://localhost:3000" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend não está acessível. Execute: docker compose up -d" -ForegroundColor Red
    exit 1
}

# Login
Write-Host ""
Write-Host "[2] Fazendo login como admin..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "admin@example.com"
        password = "123456"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.token
    Write-Host "✅ Login bem-sucedido" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, [Math]::Min(30, $token.Length)))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Falha no login. Verifique as credenciais." -ForegroundColor Red
    Write-Host "Erro: $_" -ForegroundColor Red
    exit 1
}

# Verificar dados meteorológicos
Write-Host ""
Write-Host "[3] Verificando dados meteorologicos disponiveis..." -ForegroundColor Yellow
try {
    $weatherData = Invoke-RestMethod -Uri "http://localhost:3000/api/weather/logs?page=1&size=1" -Method GET
    $weatherCount = if ($weatherData -is [Array]) { $weatherData.Count } else { if ($weatherData) { 1 } else { 0 } }
    Write-Host "📊 Total de registros: $weatherCount" -ForegroundColor Cyan

    if ($weatherCount -eq 0) {
        Write-Host "[AVISO] Nenhum dado meteorologico encontrado. Execute o collector primeiro." -ForegroundColor Yellow
        Write-Host "   docker compose up -d collector" -ForegroundColor Gray
    }
} catch {
    Write-Host "[AVISO] Erro ao verificar dados meteorologicos: $_" -ForegroundColor Yellow
}

# Tentar gerar insight
Write-Host ""
Write-Host "[4] Tentando gerar insight AI..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }

    $aiResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/ai/insights/generate" `
        -Method POST `
        -Headers $headers

    Write-Host "[OK] Insight gerado com sucesso!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Titulo: $($aiResponse.title)" -ForegroundColor Cyan
    Write-Host "Tipo: $($aiResponse.type)" -ForegroundColor Cyan
    Write-Host "Data: $($aiResponse.generatedAt)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "[CONTEUDO] Conteudo do Insight:" -ForegroundColor White
    Write-Host "----------------------------------------" -ForegroundColor Gray
    Write-Host $aiResponse.content -ForegroundColor White
    Write-Host "----------------------------------------" -ForegroundColor Gray

} catch {
    $errorMessage = $_.ErrorDetails.Message
    if ($errorMessage) {
        $errorObj = $errorMessage | ConvertFrom-Json
        Write-Host "[AVISO] $($errorObj.message)" -ForegroundColor Yellow

        if ($errorObj.message -match "GEMINI_API_KEY") {
            Write-Host ""
            Write-Host "[API KEY] Para habilitar a IA, configure sua API Key:" -ForegroundColor Cyan
            Write-Host "   1. Acesse: https://makersuite.google.com/app/apikey" -ForegroundColor Gray
            Write-Host "   2. Crie uma API Key" -ForegroundColor Gray
            Write-Host "   3. Adicione no .env: GEMINI_API_KEY=sua_chave_aqui" -ForegroundColor Gray
            Write-Host "   4. Reinicie: docker compose restart backend" -ForegroundColor Gray
        }
    } else {
        Write-Host "[ERRO] Erro ao gerar insight: $_" -ForegroundColor Red
    }
}

# Listar insights existentes
Write-Host ""
Write-Host "[5] Listando insights existentes..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
    }

    $insights = Invoke-RestMethod -Uri "http://localhost:3000/api/ai/insights?limit=5" `
        -Method GET `
        -Headers $headers

    $insightsCount = if ($insights -is [Array]) { $insights.Count } else { if ($insights) { 1 } else { 0 } }
    Write-Host "[TOTAL] Total de insights salvos: $insightsCount" -ForegroundColor Cyan

    if ($insightsCount -gt 0) {
        Write-Host ""
        Write-Host "Últimos insights:" -ForegroundColor White
        foreach ($insight in $insights) {
            Write-Host "  - $($insight.type) | $($insight.title) | $($insight.generatedAt)" -ForegroundColor Gray
        }
    }
} catch {
    Write-Host "[AVISO] Erro ao listar insights: $_" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[CONCLUIDO] Teste concluido!" -ForegroundColor Green
Write-Host ""
Write-Host "[INFO] Para mais informacoes, consulte: AI_INTEGRATION.md" -ForegroundColor Cyan
