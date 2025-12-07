FROM golang:1.18-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git

COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o worker .

FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/

COPY --from=builder /app/worker .

ENV RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
ENV QUEUE_NAME=weather_queue
ENV NESTJS_API_URL=http://backend:3000/api/weather/logs

CMD ["./worker"]

