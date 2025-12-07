package main

import (
	"bytes"
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherMessage struct {
	Location        string  `json:"location"`
	Timestamp       string  `json:"timestamp"`
	Temperature     float64 `json:"temperature"`
	Humidity        float64 `json:"humidity"`
	WindSpeed       float64 `json:"wind_speed"`
	Clouds          float64 `json:"clouds"`
	RainProbability float64 `json:"rain_probability"`
	RainAmount      float64 `json:"rain_amount"`
}

type CreateWeatherDTO struct {
	Temperature     float64  `json:"temperature"`
	Humidity        float64  `json:"humidity"`
	Date            string   `json:"date"`
	Location        string   `json:"location"`
	Rain            float64  `json:"rain"`
	RainProbability *float64 `json:"rainProbability,omitempty"`
	WindSpeed       *float64 `json:"windSpeed,omitempty"`
	Clouds          *float64 `json:"clouds,omitempty"`
}

type Config struct {
	RabbitMQURL   string
	QueueName     string
	APIBaseURL    string
	APIWeatherURL string
	APILoginURL   string
	APIEmail      string
	APIPassword   string
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func loadConfig() Config {
	base := getEnv("API_BASE_URL", "http://api:3000")
	return Config{
		RabbitMQURL:   getEnv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/"),
		QueueName:     getEnv("QUEUE_NAME", "weather-data"),
		APIBaseURL:    base,
		APIWeatherURL: base + getEnv("API_WEATHER_PATH", "/api/weather"),
		APILoginURL:   base + getEnv("API_LOGIN_PATH", "/api/auth/login"),
		APIEmail:      getEnv("API_LOGIN", "worker@example.com"),
		APIPassword:   getEnv("API_PASSWORD", "workerpass"),
	}
}

func main() {
	log.Println("[worker] starting...")

	cfg := loadConfig()
	log.Printf("[worker] RABBITMQ_URL=%s, QUEUE_NAME=%s, API_WEATHER_URL=%s",
		cfg.RabbitMQURL, cfg.QueueName, cfg.APIWeatherURL)

	authClient := NewAuthClient(cfg)

	if err := authClient.Login(context.Background()); err != nil {
		log.Fatalf("[worker] failed to login to API: %v", err)
	}

	conn, err := amqp.Dial(cfg.RabbitMQURL)
	if err != nil {
		log.Fatalf("[worker] failed to connect to RabbitMQ: %v", err)
	}
	defer conn.Close()
	log.Println("[worker] connected to RabbitMQ")

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("[worker] failed to open channel: %v", err)
	}
	defer ch.Close()

	_, err = ch.QueueDeclare(
		cfg.QueueName,
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("[worker] failed to declare queue: %v", err)
	}
	log.Printf("[worker] queue '%s' declared/ensured", cfg.QueueName)

	msgs, err := ch.Consume(
		cfg.QueueName,
		"",
		false,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("[worker] failed to register consumer: %v", err)
	}

	forever := make(chan struct{})

	go func() {
		for d := range msgs {
			handleDelivery(cfg, authClient, &d)
		}
		log.Println("[worker] delivery channel closed, exiting goroutine")
	}()

	log.Println("[worker] waiting for messages...")
	<-forever
}

func handleDelivery(cfg Config, auth *AuthClient, d *amqp.Delivery) {
	log.Printf("[worker] received message: %s", string(d.Body))

	var msg WeatherMessage
	if err := json.Unmarshal(d.Body, &msg); err != nil {
		log.Printf("[worker] invalid JSON, nack (no-requeue): %v", err)
		_ = d.Nack(false, false)
		return
	}

	if msg.Location == "" || msg.Timestamp == "" {
		log.Printf("[worker] invalid content (missing location/timestamp), nack (no-requeue)")
		_ = d.Nack(false, false)
		return
	}

	maxRetries := 3
	var lastErr error

	for attempt := 1; attempt <= maxRetries; attempt++ {
		if err := postToAPI(auth, cfg.APIWeatherURL, msg); err != nil {
			if he, ok := err.(*httpError); ok && he.StatusCode == http.StatusUnauthorized {
				log.Println("[worker] token unauthorized, trying to re-login...")
				_ = auth.Login(context.Background())
			}
			lastErr = err
			log.Printf("[worker] attempt %d to POST to API failed: %v", attempt, err)
			time.Sleep(time.Duration(attempt) * time.Second)
			continue
		}

		log.Printf("[worker] successfully processed message for location='%s' ts='%s'",
			msg.Location, msg.Timestamp)
		if err := d.Ack(false); err != nil {
			log.Printf("[worker] failed to ack message: %v", err)
		}
		return
	}

	log.Printf("[worker] all retries failed, nack (requeue=false): %v", lastErr)
	_ = d.Nack(false, false)
}

func toCreateWeatherDTO(msg WeatherMessage) CreateWeatherDTO {
	dto := CreateWeatherDTO{
		Temperature: msg.Temperature,
		Humidity:    msg.Humidity,
		Date:        msg.Timestamp,
		Location:    msg.Location,
		Rain:        msg.RainAmount,
	}
	dto.RainProbability = &msg.RainProbability
	dto.WindSpeed = &msg.WindSpeed
	dto.Clouds = &msg.Clouds
	return dto
}

func postToAPI(auth *AuthClient, url string, msg WeatherMessage) error {
	dto := toCreateWeatherDTO(msg)

	body, err := json.Marshal(dto)
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	if auth.token != "" {
		req.Header.Set("Authorization", "Bearer "+auth.token)
	}

	resp, err := auth.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &httpError{StatusCode: resp.StatusCode}
	}

	return nil
}

type httpError struct {
	StatusCode int
}

func (e *httpError) Error() string {
	return "unexpected status code from API: " +
		http.StatusText(e.StatusCode) +
		" (" + http.StatusText(e.StatusCode) + ")"
}

type AuthClient struct {
	cfg        Config
	httpClient *http.Client
	token      string
}

func NewAuthClient(cfg Config) *AuthClient {
	return &AuthClient{
		cfg:        cfg,
		httpClient: &http.Client{},
	}
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginResponse struct {
	AccessToken string `json:"access_token"`
}

func (a *AuthClient) Login(ctx context.Context) error {
	body, err := json.Marshal(loginRequest{
		Email:    a.cfg.APIEmail,
		Password: a.cfg.APIPassword,
	})
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, a.cfg.APILoginURL, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := a.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return &httpError{StatusCode: resp.StatusCode}
	}

	var lr loginResponse
	if err := json.NewDecoder(resp.Body).Decode(&lr); err != nil {
		return err
	}

	if lr.AccessToken == "" {
		return &httpError{StatusCode: resp.StatusCode}
	}

	a.token = lr.AccessToken
	log.Println("[worker] obtained access token from API")
	return nil
}