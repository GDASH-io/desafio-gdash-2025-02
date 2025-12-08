# Estágio 1: Compilação
FROM golang:1.22-alpine AS builder

WORKDIR /app

# 1. Copia o go.mod que você acabou de criar
COPY go.mod ./

# 2. Copia o código fonte (O 'tidy' precisa ler o código para saber o que baixar)
COPY *.go ./

# 3. Baixa as dependências e GERA o go.sum automaticamente aqui dentro
RUN go mod tidy

# 4. Compila o binário
RUN go build -o main .

# Estágio 2: Execução (Imagem leve)
FROM alpine:latest
WORKDIR /root/
COPY --from=builder /app/main .

# Install curl so we can probe the backend before starting the worker
RUN apk add --no-cache curl

# Add a tiny entrypoint that waits for the backend to accept TCP connections
COPY --chown=root:root ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

CMD ["/entrypoint.sh"]