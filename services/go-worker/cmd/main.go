package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gdash/go-worker/config"
	"github.com/gdash/go-worker/internal/api"
	"github.com/gdash/go-worker/internal/logger"
	"github.com/gdash/go-worker/internal/rabbitmq"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"go.uber.org/zap"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize logger with file rotation support
	if err := logger.Init(cfg.LogLevel, cfg.LogFile, cfg.LogMaxSize, cfg.LogMaxBackups, cfg.LogMaxAge); err != nil {
		fmt.Fprintf(os.Stderr, "Failed to initialize logger: %v\n", err)
		os.Exit(1)
	}
	defer logger.Sync()

	log := logger.GetLogger()
	log.Info("Starting Go Worker", zap.Any("config", cfg))

	// Create API client
	apiClient := api.NewClient(cfg)

	// Create RabbitMQ consumer
	consumer, err := rabbitmq.NewConsumer(cfg)
	if err != nil {
		log.Fatal("Failed to create RabbitMQ consumer", zap.Error(err))
	}
	defer consumer.Close()

	// Start queue monitor to update queue depth metrics
	queueMonitor := rabbitmq.NewQueueMonitor(cfg, log)
	queueMonitor.Start()
	defer queueMonitor.Stop()

	// Setup health check server
	healthServer := setupHealthServer(cfg.HealthCheckPort)
	defer healthServer.Shutdown(context.Background())

	// Handle graceful shutdown
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)

	// Start consuming in a goroutine
	done := make(chan error, 1)
	go func() {
		err := consumer.StartConsuming(func(body []byte, traceID string) error {
			log.Debug("Processing message", zap.Int("size", len(body)), zap.String("trace_id", traceID))
			return apiClient.SendWeatherData(body, traceID)
		})
		if err != nil {
			done <- err
		}
	}()

	log.Info("Worker started successfully", zap.String("queue", cfg.RabbitMQQueue))

	// Wait for shutdown signal or error
	select {
	case sig := <-sigChan:
		log.Info("Shutdown signal received", zap.String("signal", sig.String()))
	case err := <-done:
		if err != nil {
			log.Fatal("Worker error", zap.Error(err))
		}
	}

	log.Info("Worker shutting down...")
}

func setupHealthServer(port string) *http.Server {
	mux := http.NewServeMux()
	
	// Health check endpoint - general status
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status":"ok","service":"go-worker","timestamp":"` + time.Now().Format(time.RFC3339) + `"}`))
	})

	// Readiness check - ready to receive traffic
	mux.HandleFunc("/health/ready", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		// For Go Worker, it's ready if it can process messages
		// In a production system, you might check RabbitMQ connection, API connection, etc.
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status":"ready","service":"go-worker","timestamp":"` + time.Now().Format(time.RFC3339) + `"}`))
	})

	// Liveness check - service is alive
	mux.HandleFunc("/health/live", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status":"alive","service":"go-worker","timestamp":"` + time.Now().Format(time.RFC3339) + `"}`))
	})

	// Prometheus metrics endpoint
	mux.Handle("/metrics", promhttp.Handler())

	server := &http.Server{
		Addr:         ":" + port,
		Handler:      mux,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 5 * time.Second,
	}

	go func() {
		log := logger.GetLogger()
		log.Info("Health check and metrics server started", 
			zap.String("port", port),
			zap.String("health_endpoint", "/health"),
			zap.String("metrics_endpoint", "/metrics"),
		)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Error("Health check server error", zap.Error(err))
		}
	}()

	return server
}


