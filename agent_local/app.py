from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import requests
import json
import os

app = FastAPI(
    title="Llama-3.2-1B Local Chat API",
    description="API que se comunica com o Ollama para geração de texto do Llama.",
    version="1.0.0"
)

OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://ollama:11434")
MODEL_NAME = "llama3.2:1b"

class ChatRequest(BaseModel):
    prompt: str
    system_message: str = "You are a Climate News Journalist. Your role is to analyze the climate data provided in the prompt and generate a concise, engaging, and informative news story, following journalistic format. Include a headline and highlight the most relevant facts." # MUDANÇA AQUI
    temperature: float = 0.7

@app.post("/generate")
def generate_response(request_data: ChatRequest):
    """
    Gera uma resposta do Llama com base no prompt fornecido.
    """
    
    payload = {
        "model": MODEL_NAME,
        "prompt": request_data.prompt,
        "stream": False,
        "options": {
            "temperature": request_data.temperature,
            "system": request_data.system_message
        }
    }
    
    try:
        response = requests.post(
            f"{OLLAMA_API_URL}/api/generate", 
            json=payload,
            timeout=300
        )
        response.raise_for_status()
        
        ollama_response = response.json()
        
        if 'response' in ollama_response:
            return {
                "model": ollama_response.get("model"),
                "response": ollama_response["response"].strip(),
                "duration_ms": ollama_response.get("total_duration") / 1000000 if ollama_response.get("total_duration") else None
            }
        else:
            raise HTTPException(status_code=500, detail="Resposta inválida do Ollama.")

    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=503, 
            detail=f"Erro de comunicação com o Ollama. Certifique-se de que o contêiner 'ollama' está rodando. Erro: {e}"
        )

@app.get("/health")
def health_check():
    """Verifica se a API está rodando."""
    return {"status": "ok", "service": "chat-api"}