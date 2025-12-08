package main

import (
    "bytes"
    "encoding/json"
    "io"
    "log"
    "net/http"
    "os"
    "time"

    amqp "github.com/rabbitmq/amqp091-go"
)

type WeatherData struct {
    Temperature     float64 `json:"temperature"`
    FeelsLike       float64 `json:"feels_like"`
    Humidity        int     `json:"humidity"`
    Precipitation   float64 `json:"precipitation"`
    Rain            float64 `json:"rain"`
    Condition       string  `json:"condition"`        
    WeatherCode     int     `json:"weather_code"`     
    CloudCover      int     `json:"cloud_cover"`
    Pressure        float64 `json:"pressure"`
    WindSpeed       float64 `json:"wind_speed"`
    WindDirection   int     `json:"wind_direction"`
    WindGust        float64 `json:"wind_gust"`
    RainProbability int     `json:"rain_probability"`
}


func main() {
    rabbitURL := os.Getenv("RABBIT_URL")
    if rabbitURL == "" {
        rabbitURL = "amqp://guest:guest@localhost:5672/"
    }

    apiURL := os.Getenv("API_URL")
    if apiURL == "" {
        apiURL = "http://localhost:3000/api/weather/logs"
    }

    conn, err := amqp.Dial(rabbitURL)
    if err != nil {
        log.Fatalf("Error connecting to RabbitMQ: %v", err)
    }
    defer conn.Close()

    ch, err := conn.Channel()
    if err != nil {
        log.Fatalf("Error opening channel: %v", err)
    }
    defer ch.Close()

    queueName := "weather-data"

    msgs, err := ch.Consume(
        queueName,
        "",
        false,
        false,
        false,
        false,
        nil,
    )

    if err != nil {
        log.Fatalf("Error registering consumer: %v", err)
    }

    log.Printf("Worker GO connected! Consuming queue: %s", queueName)

    forever := make(chan bool)

    go func() {
        for d := range msgs {
            log.Println("Message received from queue")

            var data WeatherData
            if err := json.Unmarshal(d.Body, &data); err != nil {
                log.Printf("Error decoding JSON: %v", err)
                d.Nack(false, false) 
                continue
            }
            

            log.Printf("Received data: %+v", data)

            success := sendToAPI(apiURL, data)

            if success {
                d.Ack(false)
                log.Println(" Message ACK")
            } else {
                log.Println("Error sending to API — retry")
                time.Sleep(2 * time.Second)
                d.Nack(false, true) 
            }
        }
    }()

    <-forever
}

func sendToAPI(apiURL string, data WeatherData) bool {
    jsonData, _ := json.Marshal(data)

    req, err := http.NewRequest("POST", apiURL, bytes.NewBuffer(jsonData))
    if err != nil {
        log.Printf("Error creating request: %v", err)
        return false
    }

    req.Header.Set("Content-Type", "application/json")

    client := &http.Client{Timeout: 10 * time.Second}
    resp, err := client.Do(req)

    if err != nil {
        log.Printf("Error making HTTP request: %v", err)
        return false
    }
    defer resp.Body.Close()

    body, _ := io.ReadAll(resp.Body)

    if resp.StatusCode >= 200 && resp.StatusCode < 300 {
        log.Printf("Sent to NestJS API successfully: %s", body)
        return true
    }

    log.Printf(" API responded with error (%d): %s", resp.StatusCode, body)
    return false
}

