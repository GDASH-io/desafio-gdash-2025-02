package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestLoadConfig(t *testing.T) {
	config := loadConfig()

	if config == nil {
		t.Fatal("Config should not be nil")
	}

	if config.RabbitMQHost == "" {
		t.Error("RabbitMQHost should not be empty")
	}

	if config.APIURL == "" {
		t.Error("APIURL should not be empty")
	}

	if config.MaxRetries <= 0 {
		t.Error("MaxRetries should be greater than 0")
	}
}

func TestGetEnv(t *testing.T) {
	tests := []struct {
		name         string
		key          string
		defaultValue string
		want         string
	}{
		{
			name:         "Returns default when env var not set",
			key:          "NONEXISTENT_VAR",
			defaultValue: "default",
			want:         "default",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := getEnv(tt.key, tt.defaultValue)
			if got != tt.want {
				t.Errorf("getEnv() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestProcessMessage(t *testing.T) {
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "POST" {
			t.Errorf("Expected POST request, got %s", r.Method)
		}

		if r.Header.Get("Content-Type") != "application/json" {
			t.Errorf("Expected Content-Type application/json, got %s", r.Header.Get("Content-Type"))
		}

		w.WriteHeader(http.StatusCreated)
		w.Write([]byte(`{"success": true}`))
	}))
	defer mockServer.Close()

	config := &Config{
		APIURL:      mockServer.URL,
		APIEndpoint: "/api/weather/logs",
		MaxRetries:  3,
		RetryDelay:  1,
	}

	weatherData := WeatherData{
		Location:            "Test City",
		Latitude:            -23.5505,
		Longitude:           -46.6333,
		Timestamp:           "2024-01-01T12:00:00Z",
		Temperature:         25.5,
		ApparentTemperature: 26.0,
		Humidity:            65,
		Precipitation:       0,
		Rain:                0,
		WeatherCode:         0,
		WindSpeed:           10.5,
		WindDirection:       180,
	}

	jsonData, err := json.Marshal(weatherData)
	if err != nil {
		t.Fatalf("Failed to marshal test data: %v", err)
	}

	err = processMessage(config, jsonData)
	if err != nil {
		t.Errorf("processMessage() error = %v", err)
	}
}

func TestProcessMessage_InvalidJSON(t *testing.T) {
	config := &Config{
		APIURL:      "http://localhost:3000",
		APIEndpoint: "/api/weather/logs",
		MaxRetries:  3,
		RetryDelay:  1,
	}

	invalidJSON := []byte(`{invalid json}`)

	err := processMessage(config, invalidJSON)
	if err == nil {
		t.Error("Expected error for invalid JSON, got nil")
	}
}

func TestSendToAPI_Retry(t *testing.T) {
	attemptCount := 0
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		attemptCount++
		if attemptCount < 2 {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusCreated)
		w.Write([]byte(`{"success": true}`))
	}))
	defer mockServer.Close()

	config := &Config{
		APIURL:      mockServer.URL,
		APIEndpoint: "/test",
		MaxRetries:  3,
		RetryDelay:  1,
	}

	weatherData := &WeatherData{
		Location:    "Test City",
		Latitude:    -23.5505,
		Longitude:   -46.6333,
		Temperature: 25.5,
	}

	err := sendToAPI(config, weatherData)
	if err != nil {
		t.Errorf("sendToAPI() should succeed after retry, got error: %v", err)
	}

	if attemptCount < 2 {
		t.Errorf("Expected at least 2 attempts, got %d", attemptCount)
	}
}

func TestSendToAPI_MaxRetriesExceeded(t *testing.T) {
	mockServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer mockServer.Close()

	config := &Config{
		APIURL:      mockServer.URL,
		APIEndpoint: "/test",
		MaxRetries:  2,
		RetryDelay:  1,
	}

	weatherData := &WeatherData{
		Location:    "Test City",
		Temperature: 25.5,
	}

	err := sendToAPI(config, weatherData)
	if err == nil {
		t.Error("Expected error after max retries exceeded, got nil")
	}
}
