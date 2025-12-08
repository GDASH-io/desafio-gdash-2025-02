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

	"github.com/joho/godotenv"
	amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherData struct {
	Location            string    `json:"location"`
	Latitude            float64   `json:"latitude"`
	Longitude           float64   `json:"longitude"`
	Timestamp           string    `json:"timestamp"`
	Temperature         float64   `json:"temperature"`
	ApparentTemperature float64   `json:"apparent_temperature"`
	Humidity            float64   `json:"humidity"`
	Precipitation       float64   `json:"precipitation"`
	Rain                float64   `json:"rain"`
	WeatherCode         int       `json:"weather_code"`
	WindSpeed           float64   `json:"wind_speed"`
	WindDirection       float64   `json:"wind_direction"`
}

type Config struct {
	RabbitMQHost     string
	RabbitMQPort     string
	RabbitMQUser     string
	RabbitMQPassword string
	RabbitMQQueue    string
	APIURL           string
	APIEndpoint      string
	MaxRetries       int
	RetryDelay       time.Duration
}

func loadConfig() *Config {
	godotenv.Load()

	maxRetries, _ := strconv.Atoi(getEnv("MAX_RETRIES", "3"))
	retryDelay, _ := strconv.Atoi(getEnv("RETRY_DELAY_SECONDS", "5"))

	return &Config{
		RabbitMQHost:     getEnv("RABBITMQ_HOST", "localhost"),
		RabbitMQPort:     getEnv("RABBITMQ_PORT", "5672"),
		RabbitMQUser:     getEnv("RABBITMQ_USER", "admin"),
		RabbitMQPassword: getEnv("RABBITMQ_PASSWORD", "admin123"),
		RabbitMQQueue:    getEnv("RABBITMQ_QUEUE", "weather_data"),
		APIURL:           getEnv("API_URL", "http://localhost:3000"),
		APIEndpoint:      getEnv("API_ENDPOINT", "/api/weather/logs"),
		MaxRetries:       maxRetries,
		RetryDelay:       time.Duration(retryDelay) * time.Second,
	}
}

func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}

func connectRabbitMQ(config *Config) (*amqp.Connection, *amqp.Channel, error) {
	rabbitURL := fmt.Sprintf("amqp://%s:%s@%s:%s/",
		config.RabbitMQUser,
		config.RabbitMQPassword,
		config.RabbitMQHost,
		config.RabbitMQPort,
	)

	conn, err := amqp.Dial(rabbitURL)
	if err != nil {
		return nil, nil, fmt.Errorf("falha ao conectar ao RabbitMQ: %w", err)
	}

	ch, err := conn.Channel()
	if err != nil {
		conn.Close()
		return nil, nil, fmt.Errorf("falha ao abrir canal: %w", err)
	}

	_, err = ch.QueueDeclare(
		config.RabbitMQQueue, // name
		true,                 // durable
		false,                // delete when unused
		false,                // exclusive
		false,                // no-wait
		nil,                  // arguments
	)
	if err != nil {
		ch.Close()
		conn.Close()
		return nil, nil, fmt.Errorf("falha ao declarar fila: %w", err)
	}

	err = ch.Qos(1, 0, false)
	if err != nil {
		ch.Close()
		conn.Close()
		return nil, nil, fmt.Errorf("falha ao configurar QoS: %w", err)
	}

	return conn, ch, nil
}

func sendToAPI(config *Config, data *WeatherData) error {
	url := config.APIURL + config.APIEndpoint

	jsonData, err := json.Marshal(data)
	if err != nil {
		return fmt.Errorf("erro ao serializar JSON: %w", err)
	}

	var lastErr error
	for attempt := 1; attempt <= config.MaxRetries; attempt++ {
		req, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonData))
		if err != nil {
			lastErr = err
			continue
		}

		req.Header.Set("Content-Type", "application/json")

		client := &http.Client{Timeout: 10 * time.Second}
		resp, err := client.Do(req)
		if err != nil {
			lastErr = err
			log.Printf("Tentativa %d/%d falhou: %v", attempt, config.MaxRetries, err)
			if attempt < config.MaxRetries {
				time.Sleep(config.RetryDelay)
			}
			continue
		}
		defer resp.Body.Close()

		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			log.Printf("Dados enviados para API com sucesso (status %d)", resp.StatusCode)
			return nil
		}

		lastErr = fmt.Errorf("API retornou status %d", resp.StatusCode)
		log.Printf("Tentativa %d/%d: API retornou status %d", attempt, config.MaxRetries, resp.StatusCode)
		
		if attempt < config.MaxRetries {
			time.Sleep(config.RetryDelay)
		}
	}

	return fmt.Errorf("falha após %d tentativas: %w", config.MaxRetries, lastErr)
}

func processMessage(config *Config, body []byte) error {
	var weatherData WeatherData
	err := json.Unmarshal(body, &weatherData)
	if err != nil {
		return fmt.Errorf("erro ao deserializar JSON: %w", err)
	}

	log.Printf("Processando dados: %s - Temp: %.1f°C, Umidade: %.0f%%",
		weatherData.Location,
		weatherData.Temperature,
		weatherData.Humidity,
	)

	err = sendToAPI(config, &weatherData)
	if err != nil {
		return err
	}

	return nil
}

func main() {
	config := loadConfig()

	fmt.Println(`Worker - Go  `)
	fmt.Printf("RabbitMQ: %s:%s\n", config.RabbitMQHost, config.RabbitMQPort)
	fmt.Printf("Fila: %s\n", config.RabbitMQQueue)
	fmt.Printf("API: %s%s\n", config.APIURL, config.APIEndpoint)
	fmt.Printf("Max Retries: %d\n", config.MaxRetries)
	fmt.Println("\nConectando ao RabbitMQ...")

	conn, ch, err := connectRabbitMQ(config)
	if err != nil {
		log.Fatalf("❌ Erro fatal: %v", err)
	}
	defer conn.Close()
	defer ch.Close()

	log.Printf("Conectado ao RabbitMQ em %s:%s", config.RabbitMQHost, config.RabbitMQPort)

	msgs, err := ch.Consume(
		config.RabbitMQQueue, // queue
		"",                   // consumer
		false,                // auto-ack
		false,                // exclusive
		false,                // no-local
		false,                // no-wait
		nil,                  // args
	)
	if err != nil {
		log.Fatalf("Erro ao registrar consumidor: %v", err)
	}

	log.Println("Aguardando mensagens... (Ctrl+C para sair)")

	forever := make(chan bool)

	go func() {
		for d := range msgs {
			log.Println("\n Nova mensagem recebida")

			err := processMessage(config, d.Body)
			if err != nil {
				log.Printf("Erro ao processar mensagem: %v", err)

				d.Nack(false, true)
				log.Println("Mensagem reenfileirada")
			} else {
				d.Ack(false)
				log.Println("Mensagem processada e confirmada")
			}
		}
	}()

	log.Printf("Aguardando mensagens. Para sair pressione CTRL+C")
	<-forever
}
