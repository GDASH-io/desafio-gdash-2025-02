package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"
	"os"

	amqp "github.com/rabbitmq/amqp091-go"
)
const (
	RabbitMQURL = "amqp://guest:guest@localhost:5672/"
	QueueName   = "weather_data_queue"
	NestAPIURL = "http://localhost:3000/api/weather/logs"
	MaxRetries = 3
	RetryDelay = 2 * time.Second
)

type WeatherData struct {
	City        string  `json:"city"`
	Temperature float64 `json:"temperature"`
	Humidity    float64 `json:"humidity"` 
	WindSpeed   float64 `json:"windSpeed"`
    WindDirection float64 `json:"windDirection"`
    WindGusts   float64 `json:"windGusts"`
    WeatherCode float64 `json:"weatherCode"`
	Timestamp   string  `json:"timestamp"`
	PrecipitationDaily  string `json:"precipitationProbabilityDaily"`
	PrecipitationHourly  string `json:"precipitationProbabilityHourly"`
}

type LogPayload struct {
	Location string  `json:"location"`
	TempC    float64 `json:"temp_c"`
	Humidity float64 `json:"humidity"`
	WindSpeed   float64 `json:"windSpeed"`
    WindDirection float64 `json:"windDirection"`
    WindGusts   float64 `json:"windGusts"`
    WeatherCode float64 `json:"weatherCode"`
	Source   string  `json:"source"`
	SentAt   string  `json:"sent_at"`
	PrecipitationDaily  string `json:"precipitationProbabilityDaily"`
	PrecipitationHourly  string `json:"precipitationProbabilityHourly"`
}

func main() {
	
	rabbitHost := os.Getenv("RABBITMQ_HOST")
	if rabbitHost == "" {
		rabbitHost = "localhost"
	}

	rabbitURL := "amqp://guest:guest@" + rabbitHost + ":5672/"

	var conn *amqp.Connection
	var err error

	
	log.Printf("⏳ Tentando conectar ao RabbitMQ em: %s", rabbitHost)
	for {
		conn, err = amqp.Dial(rabbitURL)
		if err == nil {
			log.Println("✅ Conectado ao RabbitMQ com sucesso!")
			break
		}

		log.Printf("❌ Falha ao conectar: %s. Tentando novamente em 3 segundos...", err)
		time.Sleep(3 * time.Second)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	failOnError(err, "Falha ao abrir um canal")
	defer ch.Close()

	
	q, err := ch.QueueDeclare(
		QueueName, 
		true,     
		false,     
		false,     
		false,     
		nil,       
	)
	failOnError(err, "Falha ao declarar fila")

	// 3. Configurar Consumidor
	msgs, err := ch.Consume(
		q.Name, 
		"",    
		false,  
		false,  
		false,  
		false,  
		nil,    
	)
	failOnError(err, "Falha ao registrar consumidor")

	log.Printf(" [*] Worker Go iniciado. Aguardando mensagens em '%s'...", q.Name)

	
	forever := make(chan struct{})

	go func() {
		for d := range msgs {
			log.Printf(" [x] Recebido: %s", d.Body)

			err := handleMessage(d.Body)

			if err != nil {
				log.Printf(" [!] Erro no processamento: %v", err)
				
				d.Nack(false, false)
			} else {
				
				d.Ack(false)
				log.Println(" [✓] Processado com sucesso (Ack)")
			}
		}
	}()

	<-forever
}

func handleMessage(body []byte) error {

	var input WeatherData
	if err := json.Unmarshal(body, &input); err != nil {
		return fmt.Errorf("JSON inválido: %v", err)
	}

	if input.City == "" {
		return fmt.Errorf("dado incompleto: cidade vazia")
	}

	payload := LogPayload{
		Location: input.City,
		TempC:    input.Temperature,
		Source:   "go-worker-v1",
		Humidity: input.Humidity,
		WindSpeed: input.WindSpeed,
		WindDirection: input.WindDirection,
		WindGusts: input.WindGusts,
		WeatherCode: input.WeatherCode,
		SentAt:   time.Now().Format(time.RFC3339),
		PrecipitationDaily: input.PrecipitationDaily,
		PrecipitationHourly: input.PrecipitationHourly,
	}

	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	return sendToNestJS(payloadBytes)
}

func sendToNestJS(data []byte) error {
	client := &http.Client{Timeout: 10 * time.Second}
	var lastErr error

	for i := 0; i < MaxRetries; i++ {
		resp, err := client.Post(NestAPIURL, "application/json", bytes.NewBuffer(data))

		if err == nil {
			defer resp.Body.Close()

			if resp.StatusCode >= 200 && resp.StatusCode < 300 {
				log.Printf(" [>] Enviado API (Status %d)", resp.StatusCode)
				return nil
			}
			if resp.StatusCode >= 400 && resp.StatusCode < 500 {
				return fmt.Errorf("erro cliente API: %d", resp.StatusCode)
			}
			lastErr = fmt.Errorf("erro servidor API: %d", resp.StatusCode)
		} else {
			lastErr = err
		}

		log.Printf(" [!] Tentativa %d/%d falhou. Aguardando...", i+1, MaxRetries)
		time.Sleep(RetryDelay)
	}

	return fmt.Errorf("falha definitiva após %d tentativas: %v", MaxRetries, lastErr)
}

func failOnError(err error, msg string) {
	if err != nil {
		log.Panicf("%s: %s", msg, err)
	}
}
