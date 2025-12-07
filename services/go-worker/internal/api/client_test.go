package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gdash/go-worker/config"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestClient_SendWeatherData(t *testing.T) {
	// Create a mock HTTP server
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		assert.Equal(t, http.MethodPost, r.Method)
		assert.Equal(t, "/api/weather/logs", r.URL.Path)
		assert.Equal(t, "application/json", r.Header.Get("Content-Type"))

		// Check trace_id header if provided
		if traceID := r.Header.Get("X-Trace-Id"); traceID != "" {
			assert.NotEmpty(t, traceID)
		}

		// Read and validate request body
		var body map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&body)
		require.NoError(t, err)

		// Verify body contains weather data fields
		assert.Contains(t, body, "temperature_2m")
		assert.Contains(t, body, "relative_humidity_2m")

		// Return success response
		w.WriteHeader(http.StatusCreated)
		w.Write([]byte(`{"message":"Weather log created"}`))
	}))
	defer server.Close()

	// Create client with mock server URL
	cfg := &config.Config{
		APIURL:     server.URL,
		APIEndpoint: "/api/weather/logs",
	}
	client := NewClient(cfg)

	// Test data
	testData := map[string]interface{}{
		"temperature_2m":    25.5,
		"relative_humidity_2m": 65.0,
		"wind_speed_10m":   10.0,
		"precipitation":    0.5,
	}
	body, err := json.Marshal(testData)
	require.NoError(t, err)

	// Test sending data
	err = client.SendWeatherData(body, "test-trace-id")
	assert.NoError(t, err)
}

func TestClient_SendWeatherData_Error(t *testing.T) {
	// Create a mock HTTP server that returns an error
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
		w.Write([]byte(`{"error":"Internal server error"}`))
	}))
	defer server.Close()

	// Create client
	cfg := &config.Config{
		APIURL:     server.URL,
		APIEndpoint: "/api/weather/logs",
	}
	client := NewClient(cfg)

	// Test data
	testData := map[string]interface{}{
		"temperature_2m": 25.5,
	}
	body, err := json.Marshal(testData)
	require.NoError(t, err)

	// Test sending data should return error
	err = client.SendWeatherData(body, "")
	assert.Error(t, err)
}

func TestClient_SendWeatherData_InvalidJSON(t *testing.T) {
	cfg := &config.Config{
		APIURL:     "http://localhost:3000",
		APIEndpoint: "/api/weather/logs",
	}
	client := NewClient(cfg)

	// Test with invalid JSON (empty body)
	err := client.SendWeatherData([]byte(""), "")
	assert.Error(t, err)
}




