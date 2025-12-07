package metrics

import (
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

// Metrics holds all Prometheus metrics
var (
	// MessagesProcessedTotal counts total messages processed successfully
	MessagesProcessedTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "go_worker_messages_processed_total",
			Help: "Total number of messages processed successfully",
		},
		[]string{"status"}, // status: success, failed
	)

	// MessagesFailedTotal counts total messages that failed processing
	MessagesFailedTotal = promauto.NewCounter(
		prometheus.CounterOpts{
			Name: "go_worker_messages_failed_total",
			Help: "Total number of messages that failed processing after all retries",
		},
	)

	// MessagesRetriedTotal counts total retry attempts
	MessagesRetriedTotal = promauto.NewCounter(
		prometheus.CounterOpts{
			Name: "go_worker_messages_retried_total",
			Help: "Total number of message retry attempts",
		},
	)

	// BatchSizeHistogram tracks batch sizes
	BatchSizeHistogram = promauto.NewHistogram(
		prometheus.HistogramOpts{
			Name:    "go_worker_batch_size",
			Help:    "Histogram of batch sizes processed",
			Buckets: []float64{1, 5, 10, 20, 50, 100},
		},
	)

	// MessageProcessingDuration tracks time to process messages
	MessageProcessingDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "go_worker_message_processing_duration_seconds",
			Help:    "Histogram of message processing duration in seconds",
			Buckets: prometheus.ExponentialBuckets(0.001, 2, 10), // 1ms to ~1s
		},
		[]string{"status"}, // status: success, failed
	)

	// APIRequestDuration tracks API request duration
	APIRequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "go_worker_api_request_duration_seconds",
			Help:    "Histogram of API request duration in seconds",
			Buckets: prometheus.ExponentialBuckets(0.01, 2, 10), // 10ms to ~10s
		},
		[]string{"status_code"}, // HTTP status code
	)

	// CircuitBreakerState tracks circuit breaker state changes
	CircuitBreakerState = promauto.NewGaugeVec(
		prometheus.GaugeOpts{
			Name: "go_worker_circuit_breaker_state",
			Help: "Circuit breaker state (0=closed, 1=open, 2=half-open)",
		},
		[]string{"name"},
	)

	// QueueSize estimates queue size (if available)
	QueueSize = promauto.NewGauge(
		prometheus.GaugeOpts{
			Name: "go_worker_queue_size",
			Help: "Estimated queue size",
		},
	)
)

// UpdateCircuitBreakerState updates the circuit breaker state metric
func UpdateCircuitBreakerState(name, state string) {
	stateValue := 0.0
	switch state {
	case "open":
		stateValue = 1.0
	case "half-open":
		stateValue = 2.0
	case "closed":
		stateValue = 0.0
	}
	CircuitBreakerState.WithLabelValues(name).Set(stateValue)
}




