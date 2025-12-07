FROM golang:1.25.5-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o worker .

FROM alpine:3.20

WORKDIR /app

COPY --from=builder /app/worker .

CMD ["./worker"]