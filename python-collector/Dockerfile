# Use a imagem oficial do Python 3.12 Alpine
FROM python:3.12-alpine

# Defina o diretório de trabalho
WORKDIR /app

# Instale dependências do sistema necessárias para algumas bibliotecas
RUN apk add --no-cache gcc musl-dev libffi-dev

# Copie o requirements.txt para dentro do container
COPY requirements.txt .

# Instale as dependências Python
RUN pip install --no-cache-dir -r requirements.txt

# Copie todo o código da aplicação para o container
COPY . .

# Copie o arquivo .env (variáveis de ambiente)
# Se você não quiser colocar o .env no container, pode usar docker-compose para injetar
# COPY .env .

# Comando para iniciar o collector
CMD ["python", "collector.py"]
