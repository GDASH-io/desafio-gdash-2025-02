package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherMessage map[string]interface{}

type workerConfig struct {
	amqpURL   string
	queueName string
	apiBase   string
	apiKey    string
}

const (
	consumerTag        = "gdash-weather-worker"
	qosPrefetch        = 10
	reconnectPause     = 5 * time.Second
	connectRetryBase   = 3 * time.Second
	connectRetryMax    = 30 * time.Second
	httpRequestTimeout = 10 * time.Second
)

var httpClient = &http.Client{Timeout: httpRequestTimeout}

func getenv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func main() {
	log.Println("Worker Go iniciado")

	cfg := workerConfig{
		amqpURL: fmt.Sprintf(
			"amqp://%s:%s@%s:%s%s",
			getenv("RABBITMQ_USER", "guest"),
			getenv("RABBITMQ_PASSWORD", "guest"),
			getenv("RABBITMQ_HOST", "rabbitmq"),
			getenv("RABBITMQ_PORT", "5672"),
			getenv("RABBITMQ_VHOST", "/"),
		),
		queueName: getenv("RABBITMQ_QUEUE", "weather.readings"),
		apiBase:   getenv("WORKER_API_BASE_URL", "http://api:3000/api"),
		apiKey:    os.Getenv("WORKER_API_KEY"),
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	go func() {
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		sig := <-sigChan
		log.Printf("Sinal recebido (%s), encerrando worker...", sig.String())
		cancel()
	}()

	for {
		if err := consumeQueue(ctx, cfg); err != nil {
			if errors.Is(err, context.Canceled) {
				log.Println("Contexto cancelado, finalizando worker")
				break
			}

			log.Printf("Loop de consumo finalizado: %v. Tentando novamente em %s...", err, reconnectPause)
			select {
			case <-ctx.Done():
				return
			case <-time.After(reconnectPause):
			}
			continue
		}
		break
	}

	log.Println("Worker finalizado.")
}

func consumeQueue(ctx context.Context, cfg workerConfig) error {
	conn, err := dialRabbitWithRetry(ctx, cfg.amqpURL)
	if err != nil {
		return err
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		return err
	}
	defer ch.Close()

	if err := ch.Qos(qosPrefetch, 0, false); err != nil {
		return err
	}

	msgs, err := ch.Consume(
		cfg.queueName,
		consumerTag,
		false,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		return err
	}

	log.Println("Aguardando mensagens na fila:", cfg.queueName)

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case d, ok := <-msgs:
			if !ok {
				return errors.New("canal de mensagens fechado")
			}
			processDelivery(ctx, d, cfg.apiBase, cfg.apiKey)
		}
	}
}

func dialRabbitWithRetry(ctx context.Context, amqpURL string) (*amqp.Connection, error) {
	log.Printf("Conectando ao RabbitMQ em %s", amqpURL)

	attempt := 0
	for {
		attempt++
		conn, err := amqp.Dial(amqpURL)
		if err == nil {
			log.Printf("Conexão com RabbitMQ estabelecida (tentativa %d)", attempt)
			return conn, nil
		}

		delay := connectRetryBase * time.Duration(attempt)
		if delay > connectRetryMax {
			delay = connectRetryMax
		}
		log.Printf(
			"Erro ao conectar ao RabbitMQ (tentativa %d): %v. Nova tentativa em %s...",
			attempt,
			err,
			delay,
		)

		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(delay):
		}
	}
}

func processDelivery(ctx context.Context, d amqp.Delivery, apiBaseURL, apiKey string) {
	log.Printf("Mensagem recebida, size=%d bytes", len(d.Body))

	var msg WeatherMessage
	if err := json.Unmarshal(d.Body, &msg); err != nil {
		log.Printf("Erro ao decodificar JSON: %v", err)
		_ = d.Nack(false, false)
		return
	}

	retries := extractRetryCount(d.Headers)
	log.Printf("Processando mensagem (retries=%d)", retries)

	if err := sendToAPI(ctx, msg, apiBaseURL, apiKey); err != nil {
		log.Printf("Erro ao enviar para API: %v", err)
		if retries < 3 {
			if d.Headers == nil {
				d.Headers = amqp.Table{}
			}
			d.Headers["x-retries"] = retries + 1
			_ = d.Nack(false, true)
			return
		}
		log.Println("Tentativas máximas atingidas, descartando mensagem")
		_ = d.Nack(false, false)
		return
	}

	log.Println("Mensagem processada com sucesso")
	_ = d.Ack(false)
}

func extractRetryCount(headers amqp.Table) int {
	if headers == nil {
		return 0
	}

	if hdr, ok := headers["x-retries"]; ok {
		switch v := hdr.(type) {
		case int32:
			return int(v)
		case int64:
			return int(v)
		case int:
			return v
		case string:
			if i, err := strconv.Atoi(v); err == nil {
				return i
			}
		}
	}
	return 0
}

func sendToAPI(ctx context.Context, msg WeatherMessage, apiBaseURL, apiKey string) error {
	body, err := json.Marshal(msg)
	if err != nil {
		return err
	}

	url := apiBaseURL + "/weather/logs"
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	if apiKey != "" {
		req.Header.Set("x-api-key", apiKey)
	}

	resp, err := httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		return nil
	}

	return &apiStatusError{StatusCode: resp.StatusCode}
}

type apiStatusError struct {
	StatusCode int
}

func (e *apiStatusError) Error() string {
	return "API respondeu com status " + strconv.Itoa(e.StatusCode)
}
