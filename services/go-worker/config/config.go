package config

import (
	"os"
	"strconv"
	"strings"
	"time"
)

// Config holds all configuration for the application
type Config struct {
	// RabbitMQ Configuration
	RabbitMQHost            string
	RabbitMQPort            string
	RabbitMQManagementPort  string // Management API port (default: 15672)
	RabbitMQUser            string
	RabbitMQPassword        string
	RabbitMQVHost           string
	RabbitMQQueue           string

	// API Configuration
	APIURL     string
	APIEndpoint string

	// Worker Configuration
	MaxRetries   int
	RetryDelay   time.Duration
	BatchSize    int
	WorkersCount int

	// Circuit Breaker Configuration
	CircuitBreakerMaxRequests uint32
	CircuitBreakerInterval    time.Duration
	CircuitBreakerTimeout     time.Duration

	// Logging
	LogLevel      string
	LogFile       string // Optional: path to log file
	LogMaxSize    int    // Max size in MB per log file
	LogMaxBackups int    // Number of backup files
	LogMaxAge     int    // Max age in days

	// Health Check
	HealthCheckPort string
}

// Load loads configuration from environment variables
func Load() *Config {
	return &Config{
		RabbitMQHost:           getEnv("RABBITMQ_HOST", "localhost"),
		RabbitMQPort:           getEnv("RABBITMQ_PORT", "5672"),
		RabbitMQManagementPort: getEnv("RABBITMQ_MANAGEMENT_PORT", "15672"),
		RabbitMQUser:           getEnv("RABBITMQ_USER", "admin"),
		RabbitMQPassword:       getEnv("RABBITMQ_PASSWORD", "admin123"),
		RabbitMQVHost:          getEnv("RABBITMQ_VHOST", "/"),
		RabbitMQQueue:          getEnv("RABBITMQ_QUEUE", "weather_data"),

		APIURL:      getEnv("API_URL", "http://localhost:3000"),
		APIEndpoint: getEnv("API_ENDPOINT", "/api/weather/logs"),

		MaxRetries:   getEnvAsInt("MAX_RETRIES", 3),
		RetryDelay:   getEnvAsDuration("RETRY_DELAY", 5*time.Second),
		BatchSize:    getEnvAsInt("BATCH_SIZE", 10),
		WorkersCount: getEnvAsInt("WORKERS_COUNT", 3),

		CircuitBreakerMaxRequests: uint32(getEnvAsInt("CB_MAX_REQUESTS", 5)),
		CircuitBreakerInterval:    getEnvAsDuration("CB_INTERVAL", 10*time.Second),
		CircuitBreakerTimeout:     getEnvAsDuration("CB_TIMEOUT", 60*time.Second),

		LogLevel:       getEnv("LOG_LEVEL", "info"),
		LogFile:        getEnv("LOG_FILE", ""),              // Empty = stdout only
		LogMaxSize:     getEnvAsInt("LOG_MAX_SIZE", 10),     // 10 MB
		LogMaxBackups:  getEnvAsInt("LOG_MAX_BACKUPS", 5),   // 5 backups
		LogMaxAge:      getEnvAsInt("LOG_MAX_AGE", 30),      // 30 days
		HealthCheckPort: getEnv("HEALTH_CHECK_PORT", "8080"),
	}
}

// getEnv gets an environment variable or returns a default value
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return strings.TrimSpace(value)
	}
	return defaultValue
}

// getEnvAsInt gets an environment variable as int or returns a default value
func getEnvAsInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
	}
	return defaultValue
}

// getEnvAsDuration gets an environment variable as duration or returns a default value
func getEnvAsDuration(key string, defaultValue time.Duration) time.Duration {
	if value := os.Getenv(key); value != "" {
		if duration, err := time.ParseDuration(value); err == nil {
			return duration
		}
	}
	return defaultValue
}


