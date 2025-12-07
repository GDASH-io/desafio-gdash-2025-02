package metrics

import (
	"testing"

	dto "github.com/prometheus/client_model/go"
	"github.com/stretchr/testify/assert"
)

func TestUpdateCircuitBreakerState(t *testing.T) {
	tests := []struct {
		name      string
		state     string
		wantValue float64
	}{
		{
			name:      "closed state",
			state:     "closed",
			wantValue: 0.0,
		},
		{
			name:      "open state",
			state:     "open",
			wantValue: 1.0,
		},
		{
			name:      "half-open state",
			state:     "half-open",
			wantValue: 2.0,
		},
		{
			name:      "unknown state defaults to closed",
			state:     "unknown",
			wantValue: 0.0,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			testName := "test-breaker-" + tt.name
			UpdateCircuitBreakerState(testName, tt.state)

			// Get the metric value using Prometheus registry
			gauge, err := CircuitBreakerState.GetMetricWithLabelValues(testName)
			assert.NoError(t, err)

			// Convert to dto.Metric to read the value
			metric := &dto.Metric{}
			err = gauge.Write(metric)
			assert.NoError(t, err)

			assert.NotNil(t, metric.Gauge)
			assert.Equal(t, tt.wantValue, metric.Gauge.GetValue())
		})
	}
}

func TestMetricsInitialization(t *testing.T) {
	// Test that all metrics are properly initialized
	t.Run("MessagesProcessedTotal is initialized", func(t *testing.T) {
		assert.NotNil(t, MessagesProcessedTotal)
	})

	t.Run("MessagesFailedTotal is initialized", func(t *testing.T) {
		assert.NotNil(t, MessagesFailedTotal)
	})

	t.Run("MessagesRetriedTotal is initialized", func(t *testing.T) {
		assert.NotNil(t, MessagesRetriedTotal)
	})

	t.Run("BatchSizeHistogram is initialized", func(t *testing.T) {
		assert.NotNil(t, BatchSizeHistogram)
	})

	t.Run("MessageProcessingDuration is initialized", func(t *testing.T) {
		assert.NotNil(t, MessageProcessingDuration)
	})

	t.Run("APIRequestDuration is initialized", func(t *testing.T) {
		assert.NotNil(t, APIRequestDuration)
	})

	t.Run("CircuitBreakerState is initialized", func(t *testing.T) {
		assert.NotNil(t, CircuitBreakerState)
	})

	t.Run("QueueSize is initialized", func(t *testing.T) {
		assert.NotNil(t, QueueSize)
	})
}

func TestMetricsIncrement(t *testing.T) {
	t.Run("increment MessagesProcessedTotal", func(t *testing.T) {
		MessagesProcessedTotal.WithLabelValues("success").Inc()
		// No assertion needed - just verify it doesn't panic
	})

	t.Run("increment MessagesFailedTotal", func(t *testing.T) {
		MessagesFailedTotal.Inc()
		// No assertion needed - just verify it doesn't panic
	})

	t.Run("increment MessagesRetriedTotal", func(t *testing.T) {
		MessagesRetriedTotal.Inc()
		// No assertion needed - just verify it doesn't panic
	})
}

func TestMetricsObserve(t *testing.T) {
	t.Run("observe BatchSizeHistogram", func(t *testing.T) {
		BatchSizeHistogram.Observe(5.0)
		// No assertion needed - just verify it doesn't panic
	})

	t.Run("observe MessageProcessingDuration", func(t *testing.T) {
		MessageProcessingDuration.WithLabelValues("success").Observe(0.5)
		// No assertion needed - just verify it doesn't panic
	})

	t.Run("observe APIRequestDuration", func(t *testing.T) {
		APIRequestDuration.WithLabelValues("200").Observe(0.1)
		// No assertion needed - just verify it doesn't panic
	})
}

func TestMetricsSet(t *testing.T) {
	t.Run("set QueueSize", func(t *testing.T) {
		QueueSize.Set(10.0)
		// No assertion needed - just verify it doesn't panic
	})
}

