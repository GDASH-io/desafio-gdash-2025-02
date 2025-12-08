package main

import (
	"bytes"
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/redis/go-redis/v9"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var ctx = context.Background()

// Estruturas de dados compatíveis com o JSON do Python e BSON do Mongo
type Location struct {
	Lat float64 `json:"lat" bson:"lat"`
	Lon float64 `json:"lon" bson:"lon"`
}

type WeatherDetail struct {
	Temperature     float64 `json:"temperature" bson:"temperature"`
	Humidity        int     `json:"humidity" bson:"humidity"`
	WindSpeed       float64 `json:"wind_speed" bson:"wind_speed"`
	ConditionCode   int     `json:"condition_code" bson:"condition_code"`
	ConditionText   string  `json:"condition_text" bson:"condition_text"`
	RainProbability int     `json:"rain_probability" bson:"rain_probability"`
}

type WeatherData struct {
	Source      string        `json:"source" bson:"source"`
	CollectedAt string        `json:"collected_at" bson:"collected_at"` // Mantemos string ISO8601 por simplicidade
	Location    Location      `json:"location" bson:"location"`
	Weather     WeatherDetail `json:"weather" bson:"weather"`
	CreatedAt   time.Time     `json:"-" bson:"created_at"` // Campo interno para controle do banco
}

func main() {
	// 1. Carregar configurações das Variáveis de Ambiente
	redisAddr := os.Getenv("REDIS_ADDR")   // Ex: redis:6379
	queueKey := os.Getenv("QUEUE_KEY")     // Ex: weather_tasks
	mongoURI := os.Getenv("MONGO_URI")     // Ex: mongodb://admin:pass@database...

	// Fallbacks para teste local (opcional)
	if redisAddr == "" { redisAddr = "localhost:6379" }
	if queueKey == "" { queueKey = "weather_tasks" }

	log.Println("⚡ Worker Iniciado")
	log.Printf("🔌 Conectando ao Redis em: %s", redisAddr)
	log.Printf("🔌 Conectando ao Mongo URI: [HIDDEN]")

	// 2. Conexão com Redis
	rdb := redis.NewClient(&redis.Options{
		Addr: redisAddr,
	})
	
	// Teste de Ping Redis
	if _, err := rdb.Ping(ctx).Result(); err != nil {
		log.Fatalf("❌ Falha ao conectar no Redis: %v", err)
	}

	// 3. Conexão com MongoDB
	clientOptions := options.Client().ApplyURI(mongoURI)
	mongoClient, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		log.Fatalf("❌ Falha ao criar cliente Mongo: %v", err)
	}

	// Verifica a conexão Mongo
	err = mongoClient.Ping(ctx, nil)
	if err != nil {
		log.Fatalf("❌ Falha ao pingar Mongo: %v", err)
	}

	// Seleciona o Banco e a Coleção
	// Dica: O nome do banco "weather_data" vem da connection string ou hardcoded aqui
	collection := mongoClient.Database("weather_data").Collection("readings")

	log.Println("✅ Conexões estabelecidas. Aguardando jobs...")

	// 4. Loop Infinito de Processamento
	// Usamos o padrão BRPOPLPUSH -> processing queue para garantir ack-like semantics
	processingQueue := queueKey + ":processing"
	dlqQueue := queueKey + ":dlq"

	backendURL := os.Getenv("API_URL")
	if backendURL == "" {
		backendURL = os.Getenv("INTERNAL_API_URL")
	}
	if backendURL == "" {
		backendURL = "http://backend:3000"
	}

	maxRetries := 3
	if v := os.Getenv("MAX_RETRIES"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			maxRetries = n
		}
	}

	httpClient := &http.Client{Timeout: 10 * time.Second}

	for {
		// Move item atomically from queue -> processing (blocks up to 5s)
		raw, err := rdb.BRPopLPush(ctx, queueKey, processingQueue, 5*time.Second).Result()
		if err != nil {
			if err == redis.Nil {
				// Timeout sem mensagens — apenas continue para tentar novamente
				log.Printf("⏳ BRPopLPush timeout (nenhuma mensagem)")
				continue
			}
			log.Printf("⚠️ Erro ao ler fila (BRPopLPush): %v", err)
			time.Sleep(5 * time.Second)
			continue
		}

		log.Printf("📩 Mensagem recebida (moved to processing): %s", raw)

		// Parse payload
		var payload map[string]interface{}
		if err := json.Unmarshal([]byte(raw), &payload); err != nil {
			log.Printf("❌ Erro ao decodificar JSON: %v. Payload: %s", err, raw)
			// mover para DLQ e remover do processing
			if _, e := rdb.RPush(ctx, dlqQueue, raw).Result(); e != nil {
				log.Printf("⚠️ Falha ao enviar para DLQ: %v", e)
			}
			if _, e := rdb.LRem(ctx, processingQueue, 1, raw).Result(); e != nil {
				log.Printf("⚠️ Falha ao remover do processing: %v", e)
			}
			continue
		}

		retries := 0
		if v, ok := payload["_retries"]; ok {
			switch t := v.(type) {
			case float64:
				retries = int(t)
			case int:
				retries = t
			}
		}

		// Envia para API do NestJS
		endpoint := backendURL + "/api/weather/logs"
		bodyBytes, _ := json.Marshal(payload)
		req, _ := http.NewRequest("POST", endpoint, bytes.NewReader(bodyBytes))
		req.Header.Set("Content-Type", "application/json")

		resp, err := httpClient.Do(req)
		if err == nil {
			if resp != nil {
				resp.Body.Close()
			}
			if resp != nil && resp.StatusCode >= 200 && resp.StatusCode < 300 {
				// sucesso: remover do processing
				if _, e := rdb.LRem(ctx, processingQueue, 1, raw).Result(); e != nil {
					log.Printf("⚠️ Falha ao remover mensagem do processing: %v", e)
				}
				log.Printf("✅ Mensagem entregue ao backend (status %d)", resp.StatusCode)
				// opcional: persistir localmente no Mongo em goroutine
				go func(b []byte) {
					var d WeatherData
					if err := json.Unmarshal(b, &d); err == nil {
						d.CreatedAt = time.Now()
						if _, e := collection.InsertOne(ctx, d); e != nil {
							log.Printf("⚠️ Falha ao salvar no Mongo (opcional): %v", e)
						}
					}
				}(bodyBytes)
				continue
			}
			if resp != nil {
				log.Printf("❌ Backend retornou status %d", resp.StatusCode)
			}
		} else {
			log.Printf("❌ Erro ao enviar para API: %v", err)
		}

		// Falha de entrega -> retry / DLQ
		retries++
		payload["_retries"] = retries
		updated, _ := json.Marshal(payload)
		if retries <= maxRetries {
			if _, e := rdb.RPush(ctx, queueKey, updated).Result(); e != nil {
				log.Printf("⚠️ Falha ao reenfileirar para tentativa %d: %v", retries, e)
			} else {
				log.Printf("🔁 Reenfileirado para tentativa %d", retries)
			}
		} else {
			if _, e := rdb.RPush(ctx, dlqQueue, updated).Result(); e != nil {
				log.Printf("⚠️ Falha ao enviar para DLQ: %v", e)
			} else {
				log.Printf("💀 Enviado para DLQ após %d tentativas", retries)
			}
		}

		// remover o item do processing (o original popped)
		if _, e := rdb.LRem(ctx, processingQueue, 1, raw).Result(); e != nil {
			log.Printf("⚠️ Falha ao remover item do processing após falha: %v", e)
		}
	}
}