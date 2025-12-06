FROM golang:1.21-alpine AS builder

WORKDIR /app

COPY go.mod ./

COPY main.go .

RUN go mod tidy && go mod download && go mod verify

RUN CGO_ENABLED=0 GOOS=linux go build -o worker main.go

FROM alpine:latest

WORKDIR /app

COPY --from=builder /app/worker .

CMD ["./worker"]
