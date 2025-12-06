FROM golang:1.25.4-alpine AS builder
WORKDIR /src
RUN apk add --no-cache git
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -o /worker ./worker.go

FROM alpine:3.18
RUN apk add --no-cache ca-certificates
COPY --from=builder /worker /usr/local/bin/worker
ENV BACKEND_HOST=backend
ENV BACKEND_PORT=3333
CMD ["/usr/local/bin/worker"]
