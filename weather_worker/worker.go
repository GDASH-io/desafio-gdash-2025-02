package main

import (
    "bytes"
    "encoding/json"
    "fmt"
    "log"
    "net/http"
    "os"
    "time"

    amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherData struct {
    City           string  `json:"city"`
    Country        string  `json:"country"`
    Temperature    float64 `json:"temperature"`
    Humidity       float64 `json:"humidity"`
    WindSpeed      float64 `json:"windSpeed"`
    SkyCondition   string  `json:"skyCondition"`
    RainProbability any    `json:"rainProbability"`
    Timestamp      int64   `json:"timestamp"`
}

var (
    rabbitURL = os.Getenv("RABBITMQ_URL")
    queueName = os.Getenv("QUEUE_NAME")
    nestURL   = os.Getenv("NEST_API_URL") // Ex: http://backend:3000/weather/logs
)

func main() {
    log.Println("🚀 Iniciando Worker Go...")

    for {
        err := startWorker()
        if err != nil {
            log.Println("❌ Erro ao iniciar worker:", err)
        }

        log.Println("⏳ Tentando reconectar em 5s...")
        time.Sleep(5 * time.Second)
    }
}

func startWorker() error {
    conn, err := amqp.Dial(rabbitURL)
    if err != nil {
        return fmt.Errorf("erro ao conectar no RabbitMQ: %w", err)
    }
    defer conn.Close()

    ch, err := conn.Channel()
    if err != nil {
        return fmt.Errorf("erro ao abrir canal: %w", err)
    }
    defer ch.Close()

    _, err = ch.QueueDeclare(
        queueName,
        true,
        false,
        false,
        false,
        nil,
    )
    if err != nil {
        return fmt.Errorf("erro ao declarar fila: %w", err)
    }

    msgs, err := ch.Consume(
        queueName,
        "",
        false, // ❗ Ack manual
        false,
        false,
        false,
        nil,
    )
    if err != nil {
        return fmt.Errorf("erro ao iniciar consumidor: %w", err)
    }

    log.Println("📡 Worker aguardando mensagens...")

    for msg := range msgs {
        log.Println("📦 Mensagem recebida.")

        var data WeatherData
        if err := json.Unmarshal(msg.Body, &data); err != nil {
            log.Println("❌ Erro ao deserializar JSON:", err)

            msg.Nack(false, false) // ❌ descarta
            continue
        }

        // Enviar para API NestJS com retry básico
        if sendToAPI(data) {
            msg.Ack(false)
            log.Println("✅ Mensagem confirmada (ack).")
        } else {
            msg.Nack(false, true) // ❗ devolve pra fila
            log.Println("⚠️ Nack enviado, mensagem retornará para fila.")
        }
    }

    return nil
}

// ------------------------
// Envia para NestJS
// ------------------------
func sendToAPI(data WeatherData) bool {
    jsonBytes, _ := json.Marshal(data)

    for attempt := 1; attempt <= 5; attempt++ {
        resp, err := http.Post(nestURL, "application/json", bytes.NewBuffer(jsonBytes))
        if err == nil && resp.StatusCode >= 200 && resp.StatusCode < 300 {
            log.Println("🌤️ Dados enviados ao NestJS com sucesso.")
            return true
        }

        log.Printf("⚠️ Erro ao enviar para NestJS (tentativa %d/5)\n", attempt)
        time.Sleep(time.Duration(attempt) * time.Second) // Backoff progressivo
    }

    return false
}