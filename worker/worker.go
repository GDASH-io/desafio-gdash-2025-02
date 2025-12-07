package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
    
	amqp "github.com/rabbitmq/amqp091-go"
	"weather-worker/helpers"
	"weather-worker/validations"
)

var (
	rabbitUser = getEnvOrDefault("RABBITMQ_USER", "admin")
	rabbitPass = getEnvOrDefault("RABBITMQ_PASSWORD", "admin")
	rabbitHost = getEnvOrDefault("RABBITMQ_HOST", "localhost")
	queueName  = getEnvOrDefault("QUEUE_NAME", "weather_queue")
	maxRetries = 3
)

func getEnvOrDefault(key, def string) string {
	v := os.Getenv(key)
	if v == "" {
		return def
	}
	return v
}

type WeatherMessage struct {
	Temperature     float64         `json:"temperature"`
	Humidity        float64         `json:"humidity"`
	WindSpeed       float64         `json:"wind_speed"`
	WeatherCode     int             `json:"weather_code"`
	Condition       string          `json:"condition"`
	PrecipitationMM float64         `json:"precipitation_mm"`
	RainProbability float64         `json:"rain_probability"`
	Forecast        []ForecastPoint `json:"forecast"`
	Source          string          `json:"source"`
}

type ForecastPoint struct {
	Hour        int     `json:"hour"`
	Temperature float64 `json:"temperature"`
}

func main() {
	// Build the RabbitMQ connection URL
	rabbitURL := fmt.Sprintf("amqp://%s:%s@%s:5672/", rabbitUser, rabbitPass, rabbitHost)

	connection, err := amqp.Dial(rabbitURL)
	if err != nil {
		log.Fatalf("Error connecting to RabbitMQ: %v", err)
	}
	defer connection.Close()

	log.Println("Connected to RabbitMQ")

	channel, err := connection.Channel()
	if err != nil {
		log.Fatalf("Error opening channel: %v", err)
	}
	defer channel.Close()

	args := amqp.Table{
		"x-dead-letter-exchange":    "weather_dlx",
		"x-dead-letter-routing-key": "weather_dlq",
	}
	// Ensure queue exists
	_, err = channel.QueueDeclare(
		queueName,
		true, // durable
		false, // delete when unused (auto delete)
		false, // exclusive
		false, // no-wait
		args,   // arguments
	)
	if err != nil {
		log.Fatalf("Error declaring queue: %v", err)
	}

	// Dead letter exchange
	err = channel.ExchangeDeclare(
		"weather_dlx",
		"direct",
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("Error declaring DLX: %v", err)
	}
	log.Println("DLX declared")
	
	// Dead letter queue
	_, err = channel.QueueDeclare(
		"weather_dlq",
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("Error declaring DLQ: %v", err)
	}
	log.Println("DLQ declared")

	// Bind DLQ to DLX
	err = channel.QueueBind(
		"weather_dlq",
		"weather_dlq",
		"weather_dlx",
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("Error binding DLQ: %v", err)
	}

	log.Printf("Waiting for messages...\n")

	msgs, err := channel.Consume(
		queueName,
		"",
		false, // auto-ack disabled - we will manually ack 
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("Error initializing consumer: %v", err)
	}

	// Main loop to consume
	forever := make(chan bool)

	go func() {
		for d := range msgs {
			retryCount := helpers.GetRetryCount(d.Headers)
			log.Printf("Current attempt: %d\n", retryCount+1)

			var data WeatherMessage
			if err := json.Unmarshal(d.Body, &data); err != nil {
				log.Println("Error decoding JSON:", err)
				helpers.HandleRetryOrFail(channel, &d, retryCount, maxRetries, queueName, "Invalid JSON")
				continue
			}

			log.Println("Received message!")

			if !validations.IsValidTemperature(data.Temperature) {
				helpers.HandleRetryOrFail(channel, &d, retryCount, maxRetries, queueName, "Temperature out of range")
				continue
			}
			if !validations.IsValidHumidity(data.Humidity) {
				helpers.HandleRetryOrFail(channel, &d, retryCount, maxRetries, queueName, "Humidity out of range")
				continue
			}
			if !validations.IsValidWindSpeed(data.WindSpeed) {
				helpers.HandleRetryOrFail(channel, &d, retryCount, maxRetries, queueName, "Wind speed out of range")
				continue
			}

			data.Condition = helpers.WeatherCodeToText(data.WeatherCode)

			backendHost := getEnvOrDefault("BACKEND_HOST", "localhost")
			backendPort := getEnvOrDefault("BACKEND_PORT", "3333")
			apiURL := fmt.Sprintf("http://%s:%s/weather/logs", backendHost, backendPort)

			err = helpers.SendToAPI(apiURL, data)
			if err != nil {
				log.Println("Error sending to API:", err)
				helpers.HandleRetryOrFail(channel, &d, retryCount, maxRetries, queueName, "API send failure")
				continue
			}

			// Display received content
			log.Printf("🌡️ Temperature: %.2f", data.Temperature)
			log.Printf("💧 Humidity: %.2f", data.Humidity)
			log.Printf("💨 Wind Speed: %.2f", data.WindSpeed)
			log.Printf("🌤️ Condition: %s (%d)", data.Condition, data.WeatherCode)
			log.Printf("🌧️ Precipitation: %.2f mm", data.PrecipitationMM)
			log.Printf("☔ Rain Probability: %.0f%%", data.RainProbability)
			log.Printf("🔍 Source: %s", data.Source)

			// Manual ACK
			d.Ack(false)
			log.Println("Message processed and sent to API!\n")
		}
	}()

	<-forever
}