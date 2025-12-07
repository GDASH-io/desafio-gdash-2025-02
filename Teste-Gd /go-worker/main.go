package main

import (
	"log"

	"go-worker/config"
	"go-worker/consumer"
)

func main() {
	log.Println("Starting Go Worker...")

	// Load configuration
	cfg := config.Load()
	log.Printf("Configuração carregada: RabbitMQURL=%s, QueueName=%s, NestJSURL=%s", cfg.RabbitMQURL, cfg.QueueName, cfg.NestJSURL)

	// Start consumer
	consumer.Start(cfg)
}
