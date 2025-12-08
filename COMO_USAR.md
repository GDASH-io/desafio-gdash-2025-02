```md
# Como usar o projeto

### 1. Inicie o Redis

No powershell como admin, com redis instalado no windows, rode:
cd C:\redis
Start-Service redis
.\redis-cli.exe ping -> tem que retornar "PONG" para estar ok

Importante: Não feche o powershell com o redis

### 2. Inicie o Producer

Em um terminal, na pasta raiz do projeto, rode:
python -m producer.main

-> Gera dados novos a cada 5 segundos

Em outro terminal, na pasta raiz do projeto, rode:
uvicorn backend.app.main:app --reload --port 8000

### 3. Servidor ✅:

No terminal, na pasta raiz do projeto, rode:
frontend/index.html
```
