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
	Temperatura     float64 `json:"temperatura"`
	TemperaturaMin  float64 `json:"temperatura_min"`
	TemperaturaMax  float64 `json:"temperatura_max"`
	Umidade         int     `json:"umidade"`
	Pressao         float64 `json:"pressao"`
	VelocidadeVento float64 `json:"velocidade_vento"`
	DirecaoVento    float64 `json:"direcao_vento"`
	Condicao        string  `json:"condicao"`
	Descricao       string  `json:"descricao"`
	Cidade          string  `json:"cidade"`
	Pais            string  `json:"pais"`
	Latitude        float64 `json:"latitude"`
	Longitude       float64 `json:"longitude"`
	Timestamp       string  `json:"timestamp"`
}

func failOnError(err error, msg string) {
	if err != nil {
		log.Fatalf("%s: %s", msg, err)
	}
}

func logInfo(msg string) {
	log.Printf("[INFO] %s", msg)
}

func logError(msg string, err error) {
	log.Printf("[ERROR] %s: %v", msg, err)
}

func sendToAPI(data WeatherData, apiURL string, maxRetries int) error {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return fmt.Errorf("erro ao serializar dados: %v", err)
	}

	client := &http.Client{
		Timeout: 10 * time.Second,
	}

	var lastErr error
	for i := 0; i < maxRetries; i++ {
		req, err := http.NewRequest("POST", apiURL, bytes.NewBuffer(jsonData))
		if err != nil {
			lastErr = fmt.Errorf("erro ao criar requisição: %v", err)
			continue
		}

		req.Header.Set("Content-Type", "application/json")

		resp, err := client.Do(req)
		if err != nil {
			lastErr = fmt.Errorf("erro ao enviar requisição: %v", err)
			if i < maxRetries-1 {
				time.Sleep(time.Duration(i+1) * time.Second)
			}
			continue
		}
		defer resp.Body.Close()

		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			logInfo(fmt.Sprintf("Dados enviados com sucesso para API (tentativa %d/%d)", i+1, maxRetries))
			return nil
		}

		lastErr = fmt.Errorf("API retornou status %d", resp.StatusCode)
		if i < maxRetries-1 {
			time.Sleep(time.Duration(i+1) * time.Second)
		}
	}

	return lastErr
}

func main() {
	rabbitmqURL := os.Getenv("RABBITMQ_URL")
	if rabbitmqURL == "" {
		rabbitmqURL = "amqp://admin:admin@rabbitmq:5672/"
	}

	apiURL := os.Getenv("API_URL")
	if apiURL == "" {
		apiURL = "http://backend:3000/api/weather/logs"
	}

	maxRetries := 3
	if retries := os.Getenv("MAX_RETRIES"); retries != "" {
		fmt.Sscanf(retries, "%d", &maxRetries)
	}

	logInfo("Conectando ao RabbitMQ...")
	conn, err := amqp.Dial(rabbitmqURL)
	failOnError(err, "Falha ao conectar no RabbitMQ")
	defer conn.Close()

	ch, err := conn.Channel()
	failOnError(err, "Falha ao abrir canal")
	defer ch.Close()

	queueName := "weather_data"
	q, err := ch.QueueDeclare(
		queueName,
		true,  // durable
		false, // autoDelete
		false, // exclusive
		false, // noWait
		nil,   // args
	)
	failOnError(err, "Falha ao declarar fila")

	logInfo(fmt.Sprintf("Aguardando mensagens na fila '%s'...", queueName))
	logInfo(fmt.Sprintf("API URL: %s", apiURL))

	msgs, err := ch.Consume(
		q.Name,
		"",
		false, // autoAck = false para dar ack manual
		false,
		false,
		false,
		nil,
	)
	failOnError(err, "Falha ao registrar consumidor")

	forever := make(chan bool)

	go func() {
		for d := range msgs {
			var data WeatherData
			if err := json.Unmarshal(d.Body, &data); err != nil {
				logError("Erro ao parsear JSON", err)
				log.Printf("Body recebido: %s", string(d.Body))
				d.Nack(false, false)
				continue
			}

			logInfo(fmt.Sprintf("Mensagem recebida: %s - %s", data.Cidade, data.Timestamp))

			// Enviar para API NestJS
			if err := sendToAPI(data, apiURL, maxRetries); err != nil {
				logError("Falha ao enviar dados para API após retries", err)
				// Rejeitar mensagem para reprocessamento
				d.Nack(false, true)
				continue
			}

			// Confirmar processamento
			d.Ack(false)
			logInfo("Mensagem processada com sucesso")
		}
	}()

	logInfo("Worker iniciado. Para sair, CTRL+C")
	<-forever
}

