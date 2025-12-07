package main

import (
	"bytes"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)


type WeatherData struct {
	City      string  `json:"city"`
	Timestamp int64   `json:"timestamp"`
	Temp      float64 `json:"temp"`
	FeelsLike float64 `json:"feels_like"`
	Humidity  int     `json:"humidity"`
	Pressure  int     `json:"pressure"`
	WindSpeed float64 `json:"wind_speed"`
	UvIndex   float64 `json:"uv_index"`
	Condition string  `json:"condition"`
	Icon      string  `json:"icon"`
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}

func main() {
	rabbitURL := getEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
	apiURL := getEnv("API_URL", "http://localhost:3000/weather") 

	conn, err := amqp.Dial(rabbitURL)
	failOnError(err, "Falha ao conectar no RabbitMQ")
	defer conn.Close()

	ch, err := conn.Channel()
	failOnError(err, "Falha ao abrir canal")
	defer ch.Close()

	q, err := ch.QueueDeclare("dados", false, false, false, false, nil)
	failOnError(err, "Falha ao declarar fila")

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

	var forever chan struct{}

	go func() {
		for d := range msgs {
			log.Printf("Recebido: %s", d.Body)

			err := processMessage(d.Body, apiURL)

			if err != nil {
				log.Printf("Erro no processamento: %v", err)
				
				d.Nack(false, false) 
			} else {
				log.Printf("Sucesso! Enviado para API.")
				d.Ack(false)
			}
		}
	}()

	log.Printf("Go Worker rodando. Aguardando mensagens em %s", rabbitURL)
	<-forever
}

func processMessage(body []byte, apiUrl string) error {
	var data WeatherData
	err := json.Unmarshal(body, &data)
	if err != nil {
		log.Printf("Erro de JSON: %v", err)
		return err
	}

	if data.City == "" {
		log.Printf("Dados inválidos (sem cidade)")
		return nil 
	}

	return sendToApi(data, apiUrl)
}

func sendToApi(data WeatherData, url string) error {
	jsonData, _ := json.Marshal(data)
	
	maxRetries := 3
	for i := 0; i < maxRetries; i++ {
		resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonData))
		
		if err == nil {
			defer resp.Body.Close()
			if resp.StatusCode >= 200 && resp.StatusCode < 300 {
				return nil 
			}
			log.Printf("API retornou status %d", resp.StatusCode)
		} else {
			log.Printf("Falha na conexão com API: %v", err)
		}
		
		time.Sleep(2 * time.Second) 
	}

	return http.ErrHandlerTimeout
}

func failOnError(err error, msg string) {
	if err != nil {
		log.Panicf("%s: %s", msg, err)
	}
}