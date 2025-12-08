FROM python:3.11-slim

# Cria pasta da aplicação
WORKDIR /app

# Copia dependências
COPY requirements.txt .

# Instala dependências
RUN pip install --no-cache-dir -r requirements.txt

# Copia o código
COPY . .

# Variáveis de ambiente
ENV PYTHONUNBUFFERED=1

# Comando padrão
CMD ["python", "service.py"]