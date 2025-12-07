package api

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/gdash/go-worker/config"
	"github.com/gdash/go-worker/internal/logger"
	"github.com/gdash/go-worker/internal/metrics"
	"github.com/sony/gobreaker"
	"go.uber.org/zap"
)

// Client handles HTTP requests to the API
type Client struct {
	baseURL    string
	endpoint   string
	httpClient *http.Client
	circuit    *gobreaker.CircuitBreaker
	logger     *zap.Logger
}

// NewClient creates a new API client
func NewClient(cfg *config.Config) *Client {
	cbConfig := gobreaker.Settings{
		Name:        "api-client",
		MaxRequests: cfg.CircuitBreakerMaxRequests,
		Interval:    cfg.CircuitBreakerInterval,
		Timeout:     cfg.CircuitBreakerTimeout,
		ReadyToTrip: func(counts gobreaker.Counts) bool {
			failureRatio := float64(counts.TotalFailures) / float64(counts.Requests)
			return counts.Requests >= 3 && failureRatio >= 0.5
		},
		OnStateChange: func(name string, from gobreaker.State, to gobreaker.State) {
			log := logger.GetLogger()
			log.Info(
				"Circuit breaker state changed",
				zap.String("name", name),
				zap.String("from", from.String()),
				zap.String("to", to.String()),
			)
			// Update Prometheus metric
			metrics.UpdateCircuitBreakerState(name, to.String())
		},
	}

	return &Client{
		baseURL: cfg.APIURL,
		endpoint: cfg.APIEndpoint,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
		circuit: gobreaker.NewCircuitBreaker(cbConfig),
		logger:  logger.GetLogger(),
	}
}

// SendWeatherData sends weather data to the API
func (c *Client) SendWeatherData(data []byte, traceID string) error {
	startTime := time.Now()

	// Use circuit breaker
	_, err := c.circuit.Execute(func() (interface{}, error) {
		url := c.baseURL + c.endpoint

		req, err := http.NewRequest("POST", url, bytes.NewBuffer(data))
		if err != nil {
			return nil, fmt.Errorf("failed to create request: %w", err)
		}

		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("User-Agent", "gdash-go-worker/1.0")
		
		// Propagate trace_id if available
		if traceID != "" {
			req.Header.Set("X-Trace-Id", traceID)
			c.logger.Debug("Propagating trace_id to API", zap.String("trace_id", traceID))
		}

		c.logger.Debug(
			"Sending weather data to API",
			zap.String("url", url),
			zap.Int("body_size", len(data)),
		)

		apiStartTime := time.Now()
		resp, err := c.httpClient.Do(req)
		apiDuration := time.Since(apiStartTime).Seconds()

		if err != nil {
			// Record failed API request duration
			metrics.APIRequestDuration.WithLabelValues("error").Observe(apiDuration)
			return nil, fmt.Errorf("failed to send request: %w", err)
		}
		defer resp.Body.Close()

		// Record API request duration
		statusCode := strconv.Itoa(resp.StatusCode)
		metrics.APIRequestDuration.WithLabelValues(statusCode).Observe(apiDuration)

		// Read response body for error messages
		body, _ := io.ReadAll(resp.Body)

		if resp.StatusCode < 200 || resp.StatusCode >= 300 {
			return nil, fmt.Errorf(
				"API returned error status %d: %s",
				resp.StatusCode,
				string(body),
			)
		}

		c.logger.Info(
			"Weather data sent successfully",
			zap.Int("status_code", resp.StatusCode),
			zap.String("url", url),
		)

		return nil, nil
	})

	// Record message processing duration
	duration := time.Since(startTime).Seconds()
	if err != nil {
		metrics.MessageProcessingDuration.WithLabelValues("failed").Observe(duration)
		metrics.MessagesProcessedTotal.WithLabelValues("failed").Inc()
	} else {
		metrics.MessageProcessingDuration.WithLabelValues("success").Observe(duration)
		metrics.MessagesProcessedTotal.WithLabelValues("success").Inc()
	}

	return err
}

// SendBatch sends multiple weather data entries in a batch
func (c *Client) SendBatch(dataArray [][]byte, traceIDs []string) error {
	if len(dataArray) == 0 {
		return nil
	}

	// For now, send individually (can be optimized with batch endpoint)
	// TODO: Implement batch endpoint and use batchData when available
	for i, data := range dataArray {
		traceID := ""
		if i < len(traceIDs) {
			traceID = traceIDs[i]
		}
		if err := c.SendWeatherData(data, traceID); err != nil {
			c.logger.Warn(
				"Failed to send batch item",
				zap.Int("index", i),
				zap.Error(err),
			)
			// Continue with other items
		}
	}

	return nil
}


