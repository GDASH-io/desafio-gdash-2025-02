package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherMessage struct {
	Location        string   `json:"location"`
	Temperature     float64  `json:"temperature"`
	Humidity        float64  `json:"humidity"`
	WindSpeed       float64  `json:"windSpeed"`
	Condition       string   `json:"condition"`
	RainProbability *float64 `json:"rainProbability,omitempty"`
	ObservedAt      string   `json:"observedAt"`
}

func getenv(key, fallback string) string {
	v := os.Getenv(key)
	if v == "" {
		return fallback
	}
	return v
}

func main() {
	rabbitURI := getenv("RABBITMQ_URI", getenv("RABBIT_URL", "amqp://guest:guest@rabbitmq:5672/"))
	queueName := getenv("QUEUE_NAME", "weather_data")
	apiURL := getenv("API_URL", "http://api:3000/api/weather/logs")
	prefetchStr := getenv("WORKER_PREFETCH", "10")
	prefetch, err := strconv.Atoi(prefetchStr)
	if err != nil {
		prefetch = 10
	}

	for {
		if err := runWorker(rabbitURI, queueName, apiURL, prefetch); err != nil {
			log.Println("worker error, retrying in 5s:", err)
			time.Sleep(5 * time.Second)
		}
	}
}

func runWorker(rabbitURI, queueName, apiURL string, prefetch int) error {
	conn, err := amqp.Dial(rabbitURI)
	if err != nil {
		return fmt.Errorf("dial rabbitmq: %w", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		return fmt.Errorf("open channel: %w", err)
	}
	defer ch.Close()

	if err := ch.Qos(prefetch, 0, false); err != nil {
		return fmt.Errorf("set qos: %w", err)
	}

	_, err = ch.QueueDeclare(
		queueName,
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		return fmt.Errorf("queue declare: %w", err)
	}

	msgs, err := ch.Consume(
		queueName,
		"",
		false,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		return fmt.Errorf("consume: %w", err)
	}

	log.Println("Worker listening on queue", queueName)

	for msg := range msgs {
		if err := handleMessage(apiURL, &msg); err != nil {
			log.Println("error handling message, nack and requeue:", err)
			if err := msg.Nack(false, true); err != nil {
				log.Println("nack failed:", err)
			}
		} else {
			if err := msg.Ack(false); err != nil {
				log.Println("ack failed:", err)
			}
		}
	}

	return nil
}

func handleMessage(apiURL string, msg *amqp.Delivery) error {
	var payload WeatherMessage
	if err := json.Unmarshal(msg.Body, &payload); err != nil {
		return fmt.Errorf("unmarshal payload: %w", err)
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("marshal payload: %w", err)
	}

	req, err := http.NewRequest(http.MethodPost, apiURL, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("new request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("do request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		return fmt.Errorf("unexpected status from API: %s", resp.Status)
	}

	log.Printf("sent log to API for location=%s status=%s", payload.Location, resp.Status)
	return nil
}
