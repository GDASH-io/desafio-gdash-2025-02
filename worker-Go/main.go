package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/joho/godotenv"
)


func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}

type WeatherData struct {
	Temperature string `json:"temperature"`
	Humidity    string `json:"humidity"`
	WindSpeed   string `json:"windSpeed"`
	WeatherCode string   `json:"weatherCode"`
	Condition   string `json:"condition,omitempty"`
	Rain        string `json:"rain"`
	Timestamp   string `json:"timestamp"`
}

func validateWeatherData(data *WeatherData) error {
	if data.Temperature == "" {
		return fmt.Errorf("campo 'temperature' é obrigatório")
	}
	if data.Humidity == "" {
		return fmt.Errorf("campo 'humidity' é obrigatório")
	}
	if data.WindSpeed == "" {
		return fmt.Errorf("campo 'wind_speed' é obrigatório")
	}
	if data.WeatherCode == "" {
		return fmt.Errorf("campo 'weather_code' é obrigatório")
	}
	if data.Rain == "" {
		return fmt.Errorf("campo 'rain' é obrigatório")
	}
	if data.Timestamp == "" {
		return fmt.Errorf("campo 'timestamp' é obrigatório")
	}
	return nil
}

var weatherCodesMap = map[int]string{
	0:  "Céu limpo",
	1:  "Parcialmente nublado",
	2:  "Parcialmente nublado",
	3:  "Parcialmente nublado",
	45: "Neblina",
	48: "Neblina",
	51: "Garoa leve",
	53: "Garoa moderada",
	55: "Garoa forte",
	56: "Garoa congelante leve",
	57: "Garoa congelante forte",
	61: "Chuva leve",
	63: "Chuva moderada",
	65: "Chuva forte",
	66: "Chuva congelante leve",
	67: "Chuva congelante forte",
	71: "Neve leve",
	73: "Neve moderada",
	75: "Neve forte",
	77: "Grãos de neve",
	80: "Pancadas de chuva leves",
	81: "Pancadas de chuva moderadas",
	82: "Pancadas de chuva fortes",
	85: "Pancadas de neve",
	86: "Pancadas de neve",
	95: "Tempestade",
	96: "Tempestade com granizo",
	99: "Tempestade com granizo forte",
}

func getWeatherDescription(code int) string {
	if description, exists := weatherCodesMap[code]; exists {
		return description
	}
	return "Condição climática desconhecida"
}

func sendToNestJS(jsonData []byte) error {
	apiURL := getEnv("NESTJS_API_URL", "http://localhost:3000/api/weather/logs")
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Post(apiURL, "application/json", bytes.NewBuffer(jsonData))
	if err != nil {
		return fmt.Errorf("erro na requisição HTTP: %w", err)
	}
	defer resp.Body.Close()
	log.Printf("[INFO] Resposta da API NestJS: %d", resp.StatusCode)
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		return nil
	}

	return fmt.Errorf("API retornou status de erro: %d", resp.StatusCode)
}

func processMessage(msg amqp.Delivery) error {
	var rawData WeatherData
	log.Printf("[INFO] Dados recebidos: %+v", string(msg.Body))
	if err := json.Unmarshal(msg.Body, &rawData); err != nil {
		log.Printf("[ERROR] Erro ao fazer parse do JSON: %v", err)
		return fmt.Errorf("erro ao fazer parse do JSON: %w", err)
	}

	if err := validateWeatherData(&rawData); err != nil {
		log.Printf("[ERROR] Erro na validação dos dados: %v", err)
		return fmt.Errorf("erro na validação dos dados: %w", err)
	}

	fields := strings.Fields(rawData.WeatherCode)
	if len(fields) > 0 {
		code, err := strconv.Atoi(fields[0])
		if err == nil {
			rawData.Condition = getWeatherDescription(code)
		}
	}

	jsonData, err := json.Marshal(rawData)
	if err != nil {
		return fmt.Errorf("erro ao serializar dados transformados: %w", err)
	}

	if err := sendToNestJS(jsonData); err != nil {
		return fmt.Errorf("erro ao enviar para API NestJS: %w", err)
	}

	return nil
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("[AVISO] Arquivo .env não encontrado, usando variáveis de ambiente do sistema")
	}

	rabbitURL := getEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")

	conn, err := amqp.Dial(rabbitURL)
	if err != nil {
		log.Fatalf("[ERRO FATAL] Falha ao conectar ao RabbitMQ: %v", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("[ERRO FATAL] Falha ao abrir canal: %v", err)
	}
	defer ch.Close()

	queue := getEnv("QUEUE_NAME", "weather_queue")

	queueDeclared, err := ch.QueueDeclare(
		queue,
		true,  // durable
		false, // delete when unused
		false, // exclusive
		false, // no-wait
		nil,   // arguments
	)
	if err != nil {
		log.Fatalf("[ERRO FATAL] Falha ao declarar fila: %v", err)
	}

	err = ch.Qos(
		1,     // prefetch count
		0,     // prefetch size
		false, // global
	)
	if err != nil {
		log.Fatalf("[ERRO FATAL] Falha ao configurar QoS: %v", err)
	}

	msgs, err := ch.Consume(
		queueDeclared.Name,
		"",    // consumer tag
		false, // auto-ack (false para fazer ack manual)
		false, // exclusive
		false, // no-local
		false, // no-wait
		nil,   // arguments
	)
	if err != nil {
		log.Fatalf("[ERRO FATAL] Falha ao registrar consumer: %v", err)
	}

	for msg := range msgs {
		err := processMessage(msg)
		if err != nil {
			
			if err := msg.Nack(false, true); err != nil {
				log.Printf("[ERRO] Falha ao fazer NACK: %v", err)
			} else {
				
			}
		} else {
			if err := msg.Ack(false); err != nil {
				log.Printf("[ERRO] Falha ao fazer ACK: %v", err)
			} else {
				log.Printf("[ACK] Mensagem confirmada com sucesso (DeliveryTag: %d)", msg.DeliveryTag)
			}
		}
	}
}