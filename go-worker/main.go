package main

import (
	"bytes"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/rabbitmq/amqp091-go"
)

// ================== CONFIG ==================

const (
	RABBIT_URL  = "amqp://guest:guest@localhost:5672/"
	QUEUE_NAME  = "weather_queue"
	API_URL     = "http://localhost:3000/api/weather/logs"
	MAX_RETRIES = 3
)

// ================== STRUCT ==================

type Weather struct {
	Cidade          string  `json:"city"`
	Timestamp       int64   `json:"timestamp"`
	Temperatura     float64 `json:"temperature"`
	Sensacao        float64 `json:"sensation"`
	Umidade         int     `json:"humidity"`
	VentoVelocidade float64 `json:"wind_speed"`
	Condicao        string  `json:"condition"`
	Icone           string  `json:"icon"`
}

// ================== SEND TO NEST ==================

func sendToAPI(data []byte) error {
	resp, err := http.Post(API_URL, "application/json", bytes.NewBuffer(data))
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != 201 && resp.StatusCode != 200 {
		log.Printf("Status inválido retornado: %d\n", resp.StatusCode)
		return err
	}

	return nil
}

// ================== MAIN ==================

func main() {
	conn, err := amqp091.Dial(RABBIT_URL)
	if err != nil {
		log.Fatal("❌ Erro ao conectar no RabbitMQ:", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Fatal("❌ Erro ao abrir channel:", err)
	}
	defer ch.Close()

	msgs, err := ch.Consume(
		QUEUE_NAME,
		"",
		false, // auto-ack = false
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatal("❌ Erro ao consumir:", err)
	}

	log.Println("✅ Worker em GO pronto - aguardando mensagens...")

	forever := make(chan bool)

	go func() {
		for msg := range msgs {
			log.Println("📥 Recebido:", string(msg.Body))

			// ===== VALIDAR JSON =====
			var weather Weather

			err := json.Unmarshal(msg.Body, &weather)
			if err != nil {
				log.Println("❌ Erro ao converter JSON:", err)
				msg.Nack(false, false)
				continue
			}

			// ===== VALIDAÇÃO BÁSICA =====
			if weather.Cidade == "" || weather.Temperatura == 0 {
				log.Println("❌ Dados inválidos recebidos:", weather)
				msg.Nack(false, false)
				continue
			}

			log.Println("✅ Dados validados:", weather)

			jsonData, _ := json.Marshal(weather)

			// ===== ENVIO COM RETRY =====
			for attempt := 1; attempt <= MAX_RETRIES; attempt++ {
				err = sendToAPI(jsonData)

				if err == nil {
					log.Println("✅ Enviado para NestJS com sucesso")
					msg.Ack(false)
					break
				}

				log.Printf("⚠️ Tentativa %d falhou: %s\n", attempt, err)
				time.Sleep(2 * time.Second)
			}

			if err != nil {
				log.Println("❌ Todas tentativas falharam, descartando mensagem")
				msg.Nack(false, false)
			}
		}
	}()

	<-forever
}
