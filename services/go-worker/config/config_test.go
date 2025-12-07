package config

import (
	"os"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestLoad(t *testing.T) {
	t.Run("load default config", func(t *testing.T) {
		// Clear environment variables
		os.Clearenv()
		
		cfg := Load()
		
		assert.NotNil(t, cfg)
		assert.Equal(t, "localhost", cfg.RabbitMQHost)
		assert.Equal(t, "5672", cfg.RabbitMQPort)
		assert.Equal(t, "15672", cfg.RabbitMQManagementPort)
		assert.Equal(t, "admin", cfg.RabbitMQUser)
		assert.Equal(t, "admin123", cfg.RabbitMQPassword)
		assert.Equal(t, "/", cfg.RabbitMQVHost)
		assert.Equal(t, "weather_data", cfg.RabbitMQQueue)
		
		assert.Equal(t, "http://localhost:3000", cfg.APIURL)
		assert.Equal(t, "/api/weather/logs", cfg.APIEndpoint)
		
		assert.Equal(t, 3, cfg.MaxRetries)
		assert.Equal(t, 5*time.Second, cfg.RetryDelay)
		assert.Equal(t, 10, cfg.BatchSize)
		assert.Equal(t, 3, cfg.WorkersCount)
		
		assert.Equal(t, uint32(5), cfg.CircuitBreakerMaxRequests)
		assert.Equal(t, 10*time.Second, cfg.CircuitBreakerInterval)
		assert.Equal(t, 60*time.Second, cfg.CircuitBreakerTimeout)
		
		assert.Equal(t, "info", cfg.LogLevel)
		assert.Equal(t, "", cfg.LogFile)
		assert.Equal(t, 10, cfg.LogMaxSize)
		assert.Equal(t, 5, cfg.LogMaxBackups)
		assert.Equal(t, 30, cfg.LogMaxAge)
		
		assert.Equal(t, "8080", cfg.HealthCheckPort)
	})

	t.Run("load config from environment variables", func(t *testing.T) {
		// Set environment variables
		os.Setenv("RABBITMQ_HOST", "rabbitmq-test")
		os.Setenv("RABBITMQ_PORT", "5673")
		os.Setenv("RABBITMQ_MANAGEMENT_PORT", "15673")
		os.Setenv("RABBITMQ_USER", "testuser")
		os.Setenv("RABBITMQ_PASSWORD", "testpass")
		os.Setenv("RABBITMQ_VHOST", "/test")
		os.Setenv("RABBITMQ_QUEUE", "test_queue")
		
		os.Setenv("API_URL", "http://test-api:3001")
		os.Setenv("API_ENDPOINT", "/api/test")
		
		os.Setenv("MAX_RETRIES", "5")
		os.Setenv("RETRY_DELAY", "10s")
		os.Setenv("BATCH_SIZE", "20")
		os.Setenv("WORKERS_COUNT", "5")
		
		os.Setenv("CB_MAX_REQUESTS", "10")
		os.Setenv("CB_INTERVAL", "20s")
		os.Setenv("CB_TIMEOUT", "120s")
		
		os.Setenv("LOG_LEVEL", "debug")
		os.Setenv("LOG_FILE", "/tmp/test.log")
		os.Setenv("LOG_MAX_SIZE", "20")
		os.Setenv("LOG_MAX_BACKUPS", "10")
		os.Setenv("LOG_MAX_AGE", "60")
		
		os.Setenv("HEALTH_CHECK_PORT", "9090")
		
		cfg := Load()
		
		assert.NotNil(t, cfg)
		assert.Equal(t, "rabbitmq-test", cfg.RabbitMQHost)
		assert.Equal(t, "5673", cfg.RabbitMQPort)
		assert.Equal(t, "15673", cfg.RabbitMQManagementPort)
		assert.Equal(t, "testuser", cfg.RabbitMQUser)
		assert.Equal(t, "testpass", cfg.RabbitMQPassword)
		assert.Equal(t, "/test", cfg.RabbitMQVHost)
		assert.Equal(t, "test_queue", cfg.RabbitMQQueue)
		
		assert.Equal(t, "http://test-api:3001", cfg.APIURL)
		assert.Equal(t, "/api/test", cfg.APIEndpoint)
		
		assert.Equal(t, 5, cfg.MaxRetries)
		assert.Equal(t, 10*time.Second, cfg.RetryDelay)
		assert.Equal(t, 20, cfg.BatchSize)
		assert.Equal(t, 5, cfg.WorkersCount)
		
		assert.Equal(t, uint32(10), cfg.CircuitBreakerMaxRequests)
		assert.Equal(t, 20*time.Second, cfg.CircuitBreakerInterval)
		assert.Equal(t, 120*time.Second, cfg.CircuitBreakerTimeout)
		
		assert.Equal(t, "debug", cfg.LogLevel)
		assert.Equal(t, "/tmp/test.log", cfg.LogFile)
		assert.Equal(t, 20, cfg.LogMaxSize)
		assert.Equal(t, 10, cfg.LogMaxBackups)
		assert.Equal(t, 60, cfg.LogMaxAge)
		
		assert.Equal(t, "9090", cfg.HealthCheckPort)
		
		// Cleanup
		os.Clearenv()
	})

	t.Run("invalid environment values fall back to defaults", func(t *testing.T) {
		// Set invalid values
		os.Setenv("MAX_RETRIES", "invalid")
		os.Setenv("RETRY_DELAY", "invalid")
		os.Setenv("BATCH_SIZE", "not-a-number")
		os.Setenv("CB_MAX_REQUESTS", "invalid")
		os.Setenv("CB_INTERVAL", "invalid")
		os.Setenv("CB_TIMEOUT", "invalid")
		
		cfg := Load()
		
		// Should use default values
		assert.Equal(t, 3, cfg.MaxRetries)
		assert.Equal(t, 5*time.Second, cfg.RetryDelay)
		assert.Equal(t, 10, cfg.BatchSize)
		assert.Equal(t, uint32(5), cfg.CircuitBreakerMaxRequests)
		assert.Equal(t, 10*time.Second, cfg.CircuitBreakerInterval)
		assert.Equal(t, 60*time.Second, cfg.CircuitBreakerTimeout)
		
		// Cleanup
		os.Clearenv()
	})
}

func TestGetEnv(t *testing.T) {
	t.Run("get existing environment variable", func(t *testing.T) {
		os.Setenv("TEST_KEY", "test_value")
		defer os.Unsetenv("TEST_KEY")
		
		value := getEnv("TEST_KEY", "default")
		assert.Equal(t, "test_value", value)
	})

	t.Run("get non-existing environment variable returns default", func(t *testing.T) {
		os.Unsetenv("NON_EXISTING_KEY")
		
		value := getEnv("NON_EXISTING_KEY", "default_value")
		assert.Equal(t, "default_value", value)
	})
}

func TestGetEnvAsInt(t *testing.T) {
	t.Run("get valid int environment variable", func(t *testing.T) {
		os.Setenv("TEST_INT", "42")
		defer os.Unsetenv("TEST_INT")
		
		value := getEnvAsInt("TEST_INT", 0)
		assert.Equal(t, 42, value)
	})

	t.Run("get invalid int environment variable returns default", func(t *testing.T) {
		os.Setenv("TEST_INVALID_INT", "not-a-number")
		defer os.Unsetenv("TEST_INVALID_INT")
		
		value := getEnvAsInt("TEST_INVALID_INT", 100)
		assert.Equal(t, 100, value)
	})

	t.Run("get non-existing int environment variable returns default", func(t *testing.T) {
		os.Unsetenv("NON_EXISTING_INT")
		
		value := getEnvAsInt("NON_EXISTING_INT", 200)
		assert.Equal(t, 200, value)
	})
}

func TestGetEnvAsDuration(t *testing.T) {
	t.Run("get valid duration environment variable", func(t *testing.T) {
		os.Setenv("TEST_DURATION", "30s")
		defer os.Unsetenv("TEST_DURATION")
		
		value := getEnvAsDuration("TEST_DURATION", 10*time.Second)
		assert.Equal(t, 30*time.Second, value)
	})

	t.Run("get invalid duration environment variable returns default", func(t *testing.T) {
		os.Setenv("TEST_INVALID_DURATION", "not-a-duration")
		defer os.Unsetenv("TEST_INVALID_DURATION")
		
		value := getEnvAsDuration("TEST_INVALID_DURATION", 5*time.Minute)
		assert.Equal(t, 5*time.Minute, value)
	})

	t.Run("get non-existing duration environment variable returns default", func(t *testing.T) {
		os.Unsetenv("NON_EXISTING_DURATION")
		
		value := getEnvAsDuration("NON_EXISTING_DURATION", 1*time.Hour)
		assert.Equal(t, 1*time.Hour, value)
	})
}



