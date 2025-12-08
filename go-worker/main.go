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

type WeatherMessage struct {
  City            string  `json:"city"`
  Temperature     float64 `json:"temperature"`
  Humidity        float64 `json:"humidity"`
  WindSpeed       float64 `json:"wind_speed"`
  Condition       string  `json:"condition"`
  RainProbability float64 `json:"rain_probability"`
  Timestamp       string  `json:"timestamp"`
}

func main() {
  rabbitURL := os.Getenv("RABBITMQ_URL")
  backendURL := os.Getenv("BACKEND_URL")
  if backendURL == "" {
    backendURL = "http://backend:3000"
  }

  conn, err := amqp.Dial(rabbitURL)
  if err != nil {
    log.Fatalf("Erro ao conectar RabbitMQ: %v", err)
  }
  defer conn.Close()

  ch, err := conn.Channel()
  if err != nil {
    log.Fatalf("Erro ao abrir canal: %v", err)
  }
  defer ch.Close()

  q, err := ch.QueueDeclare(
    "weather_data",
    true,
    false,
    false,
    false,
    nil,
  )
  if err != nil {
    log.Fatalf("Erro ao declarar fila: %v", err)
  }

  msgs, err := ch.Consume(
    q.Name,
    "",
    false, 
    false,
    false,
    false,
    nil,
  )
  if err != nil {
    log.Fatalf("Erro ao registrar consumidor: %v", err)
  }

  forever := make(chan bool)

  go func() {
    for d := range msgs {
      log.Printf("Mensagem recebida: %s", d.Body)

      var msg WeatherMessage
      if err := json.Unmarshal(d.Body, &msg); err != nil {
        log.Printf("Erro ao parsear JSON: %v", err)
        d.Nack(false, false)
        continue
      }

      body := map[string]interface{}{
        "city":            msg.City,
        "temperature":     msg.Temperature,
        "humidity":        msg.Humidity,
        "windSpeed":       msg.WindSpeed,
        "condition":       msg.Condition,
        "rainProbability": msg.RainProbability,
      }

      jsonBody, _ := json.Marshal(body)

      url := fmt.Sprintf("%s/api/weather/logs", backendURL)
      ok := false
      for attempt := 1; attempt <= 3; attempt++ {
        resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonBody))
        if err != nil {
          log.Printf("Erro ao chamar backend (tentativa %d): %v", attempt, err)
          time.Sleep(2 * time.Second)
          continue
        }
        resp.Body.Close()
        if resp.StatusCode >= 200 && resp.StatusCode < 300 {
          ok = true
          break
        }
        log.Printf("Status HTTP inesperado: %d", resp.StatusCode)
        time.Sleep(2 * time.Second)
      }

      if ok {
        d.Ack(false)
        log.Println("Mensagem processada com sucesso.")
      } else {
        log.Println("Falha ao processar, requeue.")
        d.Nack(false, true)
      }
    }
  }()

  log.Println("Worker Go aguardando mensagens...")
  <-forever
}
