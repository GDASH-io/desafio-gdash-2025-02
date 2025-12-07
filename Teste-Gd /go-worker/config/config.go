package config

import (
	"os"
)

type Config struct {
	RabbitMQURL string
	QueueName   string
	NestJSURL   string
}

func Load() *Config {
	return &Config{
		RabbitMQURL: getEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/"),
		QueueName:   getEnv("QUEUE_NAME", "clima"),
		NestJSURL:   getEnv("NESTJS_URL", "http://localhost:3000/api/weather/logs"),
	}
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}
