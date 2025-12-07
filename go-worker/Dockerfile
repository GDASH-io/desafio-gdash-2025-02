# Usa imagem do Go
FROM golang:alpine

WORKDIR /app

# Copia os arquivos
COPY . .

# Inicia o módulo (se ainda não existir) e baixa dependências
RUN go mod init worker-go || true
RUN go get github.com/rabbitmq/amqp091-go
RUN go build -o worker main.go

# Comando que roda ao iniciar
CMD ["./worker"]