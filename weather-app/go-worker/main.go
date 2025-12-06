package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/streadway/amqp"
)

type WeatherData struct {
	Location         string  `json:"location"`
	Latitude         float64 `json:"latitude"`
	Longitude        float64 `json:"longitude"`
	Temperature      float64 `json:"temperature"`
	Humidity         float64 `json:"humidity"`
	WindSpeed        float64 `json:"windSpeed"`
	WeatherCondition string  `json:"weatherCondition"`
	RainProbability  float64 `json:"rainProbability"`
	Timestamp        string  `json:"timestamp"`
}

var (
	rabbitmqHost = getEnv("RABBITMQ_HOST", "localhost")
	rabbitmqPort = getEnv("RABBITMQ_PORT", "5672")
	rabbitmqUser = getEnv("RABBITMQ_USER", "rabbitmq")
	rabbitmqPass = getEnv("RABBITMQ_PASS", "rabbitmq123")
	apiURL       = getEnv("API_URL", "http://localhost:3003")
)

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func connectRabbitMQ(maxRetries int) (*amqp.Connection, error) {
	rabbitmqURL := fmt.Sprintf("amqp://%s:%s@%s:%s/",
		rabbitmqUser, rabbitmqPass, rabbitmqHost, rabbitmqPort)

	var conn *amqp.Connection
	var err error

	for i := 1; i <= maxRetries; i++ {
		log.Printf("Connecting to RabbitMQ (attempt %d/%d)...", i, maxRetries)

		conn, err = amqp.Dial(rabbitmqURL)
		if err == nil {
			log.Println("Connected to RabbitMQ successfully")
			return conn, nil
		}

		log.Printf("Connection failed: %v", err)

		if i < maxRetries {
			log.Println("Retrying in 5 seconds...")
			time.Sleep(5 * time.Second)
		}
	}

	return nil, fmt.Errorf("failed to connect after %d attempts: %v", maxRetries, err)
}

func sendToAPI(data WeatherData) error {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return fmt.Errorf("JSON marshal error: %v", err)
	}

	endpoint := fmt.Sprintf("%s/weather/logs", apiURL)
	maxRetries := 3
	var lastErr error

	for i := 1; i <= maxRetries; i++ {
		client := &http.Client{Timeout: 10 * time.Second}

		req, err := http.NewRequest("POST", endpoint, bytes.NewBuffer(jsonData))
		if err != nil {
			lastErr = fmt.Errorf("request creation failed: %v", err)
			continue
		}

		req.Header.Set("Content-Type", "application/json")

		resp, err := client.Do(req)
		if err != nil {
			lastErr = fmt.Errorf("request failed: %v", err)
			log.Printf("Attempt %d/%d failed: %v", i, maxRetries, err)

			if i < maxRetries {
				time.Sleep(2 * time.Second)
			}
			continue
		}
		defer resp.Body.Close()

		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			log.Printf("Data sent to API successfully (status: %d)", resp.StatusCode)
			return nil
		}

		lastErr = fmt.Errorf("API returned status %d", resp.StatusCode)
		log.Printf("Attempt %d/%d - API status %d", i, maxRetries, resp.StatusCode)

		if i < maxRetries {
			time.Sleep(2 * time.Second)
		}
	}

	return fmt.Errorf("failed after %d attempts: %v", maxRetries, lastErr)
}

func processMessage(msg amqp.Delivery) error {
	var data WeatherData

	if err := json.Unmarshal(msg.Body, &data); err != nil {
		return fmt.Errorf("JSON parse error: %v", err)
	}

	log.Printf("Message received: %.1f°C, %.0f%% humidity, %s",
		data.Temperature, data.Humidity, data.WeatherCondition)

	return sendToAPI(data)
}

func main() {
	log.Println("Weather Worker Service")
	log.Printf("RabbitMQ: %s:%s", rabbitmqHost, rabbitmqPort)
	log.Printf("API URL: %s", apiURL)
	log.Println("Starting worker...")

	conn, err := connectRabbitMQ(5)
	if err != nil {
		log.Fatalf("Fatal error: %v", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("Channel creation failed: %v", err)
	}
	defer ch.Close()

	q, err := ch.QueueDeclare("weather_data", true, false, false, false, nil)
	if err != nil {
		log.Fatalf("Queue declaration failed: %v", err)
	}

	if err := ch.Qos(1, 0, false); err != nil {
		log.Fatalf("QoS configuration failed: %v", err)
	}

	msgs, err := ch.Consume(q.Name, "", false, false, false, false, nil)
	if err != nil {
		log.Fatalf("Consumer registration failed: %v", err)
	}

	log.Println("Worker ready. Waiting for messages...")

	forever := make(chan bool)

	go func() {
		for msg := range msgs {
			log.Printf("[%s] Processing message...", time.Now().Format("15:04:05"))

			if err := processMessage(msg); err != nil {
				log.Printf("Processing error: %v", err)
				log.Println("Message will be requeued")
				msg.Nack(false, true)
			} else {
				log.Println("Message processed successfully")
				msg.Ack(false)
			}
		}
	}()

	<-forever
}
