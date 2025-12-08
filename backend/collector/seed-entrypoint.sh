#!/bin/bash
set -e

echo "Aguardando API estar pronta..."

# Aguardar até que a API esteja respondendo
MAX_RETRIES=60  # 2 minutos no total
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    # Tentar diferentes endpoints para verificar se a API está pronta
    if curl -f -s http://api:3000/api > /dev/null 2>&1 || \
       curl -f -s http://api:3000/health > /dev/null 2>&1 || \
       curl -f -s http://api:3000 > /dev/null 2>&1; then
        echo "✓ API está pronta!"
        break
    fi
    
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $((RETRY_COUNT % 5)) -eq 0 ]; then
        echo "  Tentativa $RETRY_COUNT/$MAX_RETRIES - Aguardando API..."
    fi
    sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo "⚠ Timeout aguardando API. Tentando executar seed mesmo assim..."
fi

# Aguardar mais um pouco para garantir que a API está totalmente pronta
sleep 3

# Executar o seed
echo "Executando seed..."
python seed.py

echo "Seed concluído!"

