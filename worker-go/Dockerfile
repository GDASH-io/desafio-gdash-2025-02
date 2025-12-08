FROM golang:1.22-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o worker main.go

FROM alpine:3.20

WORKDIR /app

COPY --from=builder /app/worker /app/worker

RUN apk add --no-cache ca-certificates

CMD ["/app/worker"]
