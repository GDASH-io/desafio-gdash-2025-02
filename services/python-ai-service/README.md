# GDASH Python AI Service

Serviço de IA para análise de dados climáticos e geração de insights.

## Funcionalidades

- **Análise de Dados**: Análise de dados climáticos históricos
- **Modelos de ML**: Modelos básicos de machine learning para previsões
- **Geração de Insights**: Insights automáticos baseados em padrões climáticos
- **Previsões**: Previsões de temperatura e outras variáveis

## Tecnologias

- FastAPI
- scikit-learn
- pandas
- numpy
- pymongo

## Endpoints

- `GET /health` - Health check
- `GET /api/insights` - Obter insights
- `POST /api/insights/generate` - Gerar novos insights

## Execução

```bash
# Instalar dependências
pip install -r requirements.txt

# Executar servidor
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Variáveis de Ambiente

- `MONGODB_URI` - URI do MongoDB (padrão: mongodb://admin:admin123@mongodb:27017/gdash?authSource=admin)
- `LOG_LEVEL` - Nível de log (padrão: INFO)

