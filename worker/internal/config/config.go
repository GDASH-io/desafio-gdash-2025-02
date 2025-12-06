package config

import (
	"os"
	"strconv"
)

type Config struct {
	RabbitURL      string
	RabbitQueue    string
	RabbitExchange string
	RabbitKey      string
	Prefetch       int

	BackendURL     string
	WorkerSecret   string

	Concurrency    int
	MetricsPort    string
	LogLevel       string
}

func Load() *Config {
	prefetch := getInt("RABBITMQ_PREFETCH", 10)
	concurrency := getInt("WORKER_CONCURRENCY", 5)

	return &Config{
		RabbitURL:      getenv("RABBITMQ_URL", "amqp://guest:guest@enock-rabbitmq:5672/"),
		RabbitQueue:    getenv("RABBITMQ_QUEUE", "weather.readings"),
		RabbitExchange: getenv("RABBITMQ_EXCHANGE", "weather_exchange"),
		RabbitKey:      getenv("RABBITMQ_ROUTING_KEY", "weather.reading"),
		Prefetch:       prefetch,

		BackendURL:     getenv("BACKEND_BASE_URL", "http://enock-api:3000"),
		WorkerSecret:   getenv("WORKER_SECRET", ""),

		Concurrency:    concurrency,
		MetricsPort:    getenv("WORKER_METRICS_PORT", "9000"),
		LogLevel:       getenv("LOG_LEVEL", "info"),
	}
}

func getenv(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func getInt(k string, def int) int {
	if v := os.Getenv(k); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return def
}