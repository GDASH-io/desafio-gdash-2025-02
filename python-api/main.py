import os
import threading
import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, Security, HTTPException, Query
from fastapi.security.api_key import APIKeyHeader
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from weather_service import fetch_weather, WeatherResponse

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

API_KEY = os.getenv("API_KEY", "DEFAULT_KEY")
API_KEY_NAME = "X-API-Key"
COLLECTION_INTERVAL = int(os.getenv("COLLECTION_INTERVAL", "300"))  # 5 minutos padrão
DEFAULT_LAT = float(os.getenv("DEFAULT_LAT", "-23.541650772094727"))
DEFAULT_LON = float(os.getenv("DEFAULT_LON", "-46.365081787109375"))

api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)


async def verify_api_key(api_key: str = Security(api_key_header)):
    """Valida a API Key fornecida no header."""
    if not api_key:
        logger.warning("Tentativa de acesso sem API Key")
        raise HTTPException(
            status_code=401, 
            detail="API Key não fornecida. Use o header X-API-Key."
        )
    
    if api_key != API_KEY:
        logger.warning(f"Tentativa de acesso com API Key inválida: {api_key[:8]}...")
        raise HTTPException(
            status_code=403, 
            detail="API Key inválida."
        )
    
    return api_key


def producer_loop():
    """Loop produtor que coleta dados meteorológicos periodicamente."""
    logger.info(f"Producer iniciado. Coletando dados a cada {COLLECTION_INTERVAL}s")
    
    consecutive_failures = 0
    max_failures = 3
    
    while True:
        try:
            logger.info(f"Coletando dados meteorológicos (lat={DEFAULT_LAT}, lon={DEFAULT_LON})")
            
            data = fetch_weather(DEFAULT_LAT, DEFAULT_LON)
            
            if data:
                logger.info("Dados coletados e enviados ao RabbitMQ com sucesso")
                consecutive_failures = 0
            else:
                consecutive_failures += 1
                logger.error(f"Falha na coleta de dados ({consecutive_failures}/{max_failures})")
                
                if consecutive_failures >= max_failures:
                    logger.critical(
                        f"Producer falhou {max_failures} vezes consecutivas. "
                        f"Aguardando intervalo antes de tentar novamente."
                    )
                    
        except Exception as e:
            consecutive_failures += 1
            logger.error(f"Erro no producer loop: {e}", exc_info=True)
            
            if consecutive_failures >= max_failures:
                logger.critical("Muitas falhas consecutivas no producer. Verificar conectividade.")
        
        logger.debug(f"Aguardando {COLLECTION_INTERVAL}s até próxima coleta")
        time.sleep(COLLECTION_INTERVAL)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gerencia ciclo de vida da aplicação."""
    logger.info("Iniciando aplicação Weather API...")
    
    if API_KEY == "DEFAULT_KEY":
        logger.warning("⚠️  API_KEY não definida! Usando chave padrão (INSEGURO)")
    
    producer_thread = threading.Thread(target=producer_loop, daemon=True, name="ProducerThread")
    producer_thread.start()
    logger.info("✓ Producer thread iniciada em background")
    
    yield
    
    logger.info("Encerrando aplicação...")


app = FastAPI(
    title="Weather Clean API",
    version="1.0.0",
    description=(
        "API de dados meteorológicos com coleta automática e publicação em RabbitMQ. "
        "Requer autenticação via API Key no header X-API-Key."
    ),
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Handler global para exceções não tratadas."""
    logger.error(f"Erro não tratado: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Erro interno do servidor",
            "message": str(exc) if os.getenv("DEBUG") else "Ocorreu um erro inesperado"
        }
    )


@app.get(
    "/",
    tags=["Status"],
    summary="Health check da API"
)
def root():
    """Endpoint de verificação de saúde da API."""
    logger.debug("Health check requisitado")
    return {
        "status": "online",
        "service": "Weather API",
        "version": "1.0.0"
    }


@app.get(
    "/health",
    tags=["Status"],
    summary="Verificação detalhada de saúde"
)
def health_check():
    """Endpoint detalhado de health check."""
    return {
        "status": "healthy",
        "service": "Weather API",
        "collection_interval": COLLECTION_INTERVAL,
        "default_location": {
            "latitude": DEFAULT_LAT,
            "longitude": DEFAULT_LON
        }
    }


@app.get(
    "/weather",
    response_model=WeatherResponse,
    tags=["Weather"],
    summary="Obtém dados meteorológicos",
    description="Retorna dados meteorológicos atuais, horários e diários para coordenadas específicas.",
    dependencies=[Security(verify_api_key)]
)
def get_weather(
    lat: float = Query(
        DEFAULT_LAT,
        description="Latitude da localização",
        ge=-90,
        le=90,
        example=-23.5417
    ),
    lon: float = Query(
        DEFAULT_LON,
        description="Longitude da localização",
        ge=-180,
        le=180,
        example=-46.3651
    )
):
    """
    Obtém dados meteorológicos para localização específica.
    
    - **lat**: Latitude (entre -90 e 90)
    - **lon**: Longitude (entre -180 e 180)
    """
    logger.info(f"Requisição de dados meteorológicos: lat={lat}, lon={lon}")
    
    try:
        data = fetch_weather(lat, lon)
        
        if not data:
            logger.error("Falha ao obter dados meteorológicos")
            raise HTTPException(
                status_code=503,
                detail="Serviço meteorológico temporariamente indisponível"
            )
        
        logger.info("Dados meteorológicos retornados com sucesso")
        return data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erro ao processar requisição: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Erro ao processar dados meteorológicos"
        )


if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", "8000"))
    host = os.getenv("HOST", "0.0.0.0")
    
    logger.info(f"Iniciando servidor em {host}:{port}")
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=os.getenv("DEBUG", "false").lower() == "true",
        log_level="info"
    )