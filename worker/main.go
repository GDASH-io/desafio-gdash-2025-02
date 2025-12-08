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

type WeatherMsg struct {
    Location                 string  `json:"location"`
    Temperature              float64 `json:"temperature"`
    Humidity                 float64 `json:"humidity"`
    WindSpeed                float64 `json:"windSpeed"`
    Condition                string  `json:"condition"`
    PrecipitationProbability float64 `json:"precipitationProbability"`
    Timestamp                string  `json:"timestamp"`
}

func main() {
    rabbitURL := getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
    apiURL := getenv("API_URL", "http://api:3000/api")
    workerKey := getenv("WORKER_SECRET", "worker")

    conn, err := amqp.Dial(rabbitURL)
    must(err)
    defer conn.Close()

    ch, err := conn.Channel()
    must(err)
    defer ch.Close()

    q, err := ch.QueueDeclare("weather_logs", true, false, false, false, nil)
    must(err)

    msgs, err := ch.Consume(q.Name, "", false, false, false, false, nil)
    must(err)

    log.Println("worker started")
    for d := range msgs {
        var m WeatherMsg
        if err := json.Unmarshal(d.Body, &m); err != nil {
            log.Println("json error", err)
            d.Nack(false, false)
            continue
        }
        body, _ := json.Marshal(m)
        req, _ := http.NewRequest("POST", apiURL+"/weather/logs", bytes.NewBuffer(body))
        req.Header.Set("Content-Type", "application/json")
        req.Header.Set("X-Worker-Key", workerKey)
        client := &http.Client{Timeout: 10 * time.Second}
        resp, err := client.Do(req)
        if err != nil {
            log.Println("post error", err)
            d.Nack(false, true)
            continue
        }
        if resp.StatusCode >= 200 && resp.StatusCode < 300 {
            d.Ack(false)
            log.Println("ok")
        } else {
            d.Nack(false, false)
            log.Println("bad status", resp.StatusCode)
        }
        resp.Body.Close()
    }
}

func must(err error) {
    if err != nil {
        log.Fatal(err)
    }
}

func getenv(k, def string) string {
    v := os.Getenv(k)
    if v == "" {
        return def
    }
    return v
}

