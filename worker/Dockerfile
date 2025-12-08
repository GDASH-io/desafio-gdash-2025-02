FROM golang:1.21-alpine AS build
WORKDIR /app
COPY go.mod ./
RUN go mod download
COPY . .
RUN go build -o worker

FROM alpine:3.19
WORKDIR /app
ENV RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
ENV API_URL=http://api:3000/api
COPY --from=build /app/worker ./worker
CMD ["./worker"]

