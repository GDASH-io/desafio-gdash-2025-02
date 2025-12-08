package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/rabbitmq/amqp091-go"
)

type WeatherPayload struct {
	Timestamp string      `json:"timestamp"`
	Latitude  float64     `json:"latitude"`
	Longitude float64     `json:"longitude"`
	Current   interface{} `json:"current"`
	Hourly    interface{} `json:"hourly"`
	Daily     interface{} `json:"daily"`
}

type Config struct {
	RabbitURL      string
	NestURL        string
	QueueName      string
	MaxRetries     int
	RetryDelay     time.Duration
	RequestTimeout time.Duration
}

var (
	infoLog  *log.Logger
	errorLog *log.Logger
	config   Config
)

func init() {
	infoLog = log.New(os.Stdout, "[INFO] ", log.Ldate|log.Ltime|log.Lshortfile)
	errorLog = log.New(os.Stderr, "[ERROR] ", log.Ldate|log.Ltime|log.Lshortfile)
}

func main() {
	infoLog.Println("Iniciando Weather Worker...")

	if err := loadConfig(); err != nil {
		errorLog.Fatalf("Erro ao carregar configurações: %v", err)
	}

	conn, err := connectRabbitMQ()
	if err != nil {
		errorLog.Fatalf("Falha ao conectar ao RabbitMQ após tentativas: %v", err)
	}
	defer func() {
		if err := conn.Close(); err != nil {
			errorLog.Printf("Erro ao fechar conexão RabbitMQ: %v", err)
		} else {
			infoLog.Println("Conexão RabbitMQ fechada com sucesso")
		}
	}()

	ch, err := conn.Channel()
	if err != nil {
		errorLog.Fatalf("Erro ao criar canal RabbitMQ: %v", err)
	}
	defer func() {
		if err := ch.Close(); err != nil {
			errorLog.Printf("Erro ao fechar canal RabbitMQ: %v", err)
		}
	}()

	if err := ch.Qos(1, 0, false); err != nil {
		errorLog.Printf("Aviso: Falha ao configurar QoS: %v", err)
	}

	_, err = ch.QueueDeclare(
		config.QueueName,
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		errorLog.Fatalf("Erro ao declarar fila: %v", err)
	}

	msgs, err := ch.Consume(
		config.QueueName,
		"",
		false,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		errorLog.Fatalf("Erro ao iniciar consumo da fila: %v", err)
	}

	infoLog.Printf("✓ Worker operacional. Consumindo fila '%s'", config.QueueName)
	infoLog.Printf("✓ Enviando dados para: %s", config.NestURL)

	closeChan := make(chan *amqp091.Error)
	conn.NotifyClose(closeChan)

	processMessages(msgs, closeChan)
}

func loadConfig() error {
	config.RabbitURL = os.Getenv("RABBIT_URL")
	if config.RabbitURL == "" {
		return fmt.Errorf("RABBIT_URL não definida")
	}

	config.NestURL = os.Getenv("NEST_URL")
	if config.NestURL == "" {
		return fmt.Errorf("NEST_URL não definida")
	}

	config.QueueName = getEnvOrDefault("QUEUE_NAME", "weather_queue")
	config.MaxRetries = 3
	config.RetryDelay = 5 * time.Second
	config.RequestTimeout = 30 * time.Second

	infoLog.Printf("Configuração carregada:")
	infoLog.Printf("  - Queue: %s", config.QueueName)
	infoLog.Printf("  - NestJS URL: %s", config.NestURL)
	infoLog.Printf("  - Max Retries: %d", config.MaxRetries)

	return nil
}

func getEnvOrDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func connectRabbitMQ() (*amqp091.Connection, error) {
	var conn *amqp091.Connection
	var err error

	for i := 0; i < config.MaxRetries; i++ {
		infoLog.Printf("Tentando conectar ao RabbitMQ (tentativa %d/%d)...", i+1, config.MaxRetries)

		conn, err = amqp091.Dial(config.RabbitURL)
		if err == nil {
			infoLog.Println("✓ Conectado ao RabbitMQ com sucesso")
			return conn, nil
		}

		errorLog.Printf("Falha na conexão: %v", err)

		if i < config.MaxRetries-1 {
			infoLog.Printf("Aguardando %v antes de tentar novamente...", config.RetryDelay)
			time.Sleep(config.RetryDelay)
		}
	}

	return nil, fmt.Errorf("falha ao conectar após %d tentativas: %w", config.MaxRetries, err)
}

func processMessages(msgs <-chan amqp091.Delivery, closeChan <-chan *amqp091.Error) {
	messagesProcessed := 0
	messagesFailed := 0

	for {
		select {
		case err := <-closeChan:
			if err != nil {
				errorLog.Printf("Conexão RabbitMQ fechada: %v", err)
			}
			infoLog.Printf("Total processado: %d | Falhas: %d", messagesProcessed, messagesFailed)
			return

		case msg, ok := <-msgs:
			if !ok {
				infoLog.Println("Canal de mensagens fechado")
				infoLog.Printf("Total processado: %d | Falhas: %d", messagesProcessed, messagesFailed)
				return
			}

			if err := handleMessage(msg); err != nil {
				errorLog.Printf("Erro ao processar mensagem: %v", err)
				messagesFailed++
			} else {
				messagesProcessed++
			}

			if messagesProcessed%10 == 0 && messagesProcessed > 0 {
				infoLog.Printf("Estatísticas: %d processadas | %d falhas", messagesProcessed, messagesFailed)
			}
		}
	}
}

func handleMessage(msg amqp091.Delivery) error {
	infoLog.Printf("Processando mensagem [ID: %s]", msg.MessageId)

	var payload WeatherPayload
	if err := json.Unmarshal(msg.Body, &payload); err != nil {
		errorLog.Printf("Payload JSON inválido: %v", err)
		errorLog.Printf("Corpo da mensagem: %s", string(msg.Body))

		if err := msg.Nack(false, false); err != nil {
			errorLog.Printf("Erro ao nack mensagem: %v", err)
		}
		return fmt.Errorf("payload inválido: %w", err)
	}

	if err := validatePayload(&payload); err != nil {
		errorLog.Printf("Validação falhou: %v", err)
		if err := msg.Nack(false, false); err != nil {
			errorLog.Printf("Erro ao nack mensagem: %v", err)
		}
		return fmt.Errorf("validação falhou: %w", err)
	}

	if err := sendToNestJS(&payload); err != nil {
		errorLog.Printf("Falha ao enviar para NestJS: %v", err)

		if err := msg.Nack(false, true); err != nil {
			errorLog.Printf("Erro ao nack mensagem com requeue: %v", err)
		}
		return fmt.Errorf("falha ao enviar para NestJS: %w", err)
	}

	if err := msg.Ack(false); err != nil {
		errorLog.Printf("Erro ao ack mensagem: %v", err)
		return fmt.Errorf("erro ao confirmar mensagem: %w", err)
	}

	infoLog.Printf("✓ Mensagem processada com sucesso [lat: %.4f, lon: %.4f]",
		payload.Latitude, payload.Longitude)

	return nil
}

func validatePayload(payload *WeatherPayload) error {
	if payload.Timestamp == "" {
		return fmt.Errorf("timestamp vazio")
	}

	if payload.Latitude < -90 || payload.Latitude > 90 {
		return fmt.Errorf("latitude inválida: %.4f", payload.Latitude)
	}

	if payload.Longitude < -180 || payload.Longitude > 180 {
		return fmt.Errorf("longitude inválida: %.4f", payload.Longitude)
	}

	if payload.Current == nil {
		return fmt.Errorf("dados current ausentes")
	}

	return nil
}

func sendToNestJS(payload *WeatherPayload) error {
	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("erro ao serializar payload: %w", err)
	}

	endpoint := config.NestURL + "/api/weather"
	req, err := http.NewRequest("POST", endpoint, bytes.NewBuffer(body))
	if err != nil {
		return fmt.Errorf("erro ao criar requisição: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("User-Agent", "WeatherWorker/1.0")

	client := &http.Client{
		Timeout: config.RequestTimeout,
	}

	infoLog.Printf("Enviando dados para NestJS: %s", endpoint)
	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("erro HTTP: %w", err)
	}
	defer func() {
		if err := resp.Body.Close(); err != nil {
			errorLog.Printf("Erro ao fechar response body: %v", err)
		}
	}()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		errorLog.Printf("Erro ao ler resposta: %v", err)
	}

	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		infoLog.Printf("✓ NestJS respondeu: %d %s", resp.StatusCode, http.StatusText(resp.StatusCode))
		return nil
	}

	errorLog.Printf("NestJS retornou erro:")
	errorLog.Printf("  Status: %d %s", resp.StatusCode, http.StatusText(resp.StatusCode))
	errorLog.Printf("  Resposta: %s", string(respBody))

	return fmt.Errorf("NestJS retornou status %d: %s", resp.StatusCode, string(respBody))
}
