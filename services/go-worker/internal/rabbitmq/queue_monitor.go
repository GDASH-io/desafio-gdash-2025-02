package rabbitmq

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/gdash/go-worker/config"
	"github.com/gdash/go-worker/internal/metrics"
	"go.uber.org/zap"
)

// QueueInfo represents queue information from RabbitMQ Management API
type QueueInfo struct {
	Name  string `json:"name"`
	VHost string `json:"vhost"`
	Messages int `json:"messages"`
	MessagesReady int `json:"messages_ready"`
	MessagesUnacknowledged int `json:"messages_unacknowledged"`
}

// QueueMonitor monitors RabbitMQ queue depth
type QueueMonitor struct {
	config     *config.Config
	httpClient *http.Client
	logger     *zap.Logger
	ticker     *time.Ticker
	done       chan bool
}

// NewQueueMonitor creates a new queue monitor
func NewQueueMonitor(cfg *config.Config, logger *zap.Logger) *QueueMonitor {
	return &QueueMonitor{
		config: cfg,
		httpClient: &http.Client{
			Timeout: 5 * time.Second,
		},
		logger: logger,
		done:   make(chan bool),
	}
}

// Start starts monitoring the queue depth
func (qm *QueueMonitor) Start() {
	// Update immediately
	qm.updateQueueSize()

	// Update every 30 seconds
	qm.ticker = time.NewTicker(30 * time.Second)

	go func() {
		for {
			select {
			case <-qm.ticker.C:
				qm.updateQueueSize()
			case <-qm.done:
				return
			}
		}
	}()
}

// Stop stops monitoring
func (qm *QueueMonitor) Stop() {
	if qm.ticker != nil {
		qm.ticker.Stop()
	}
	close(qm.done)
}

// updateQueueSize fetches queue size from RabbitMQ Management API and updates metrics
func (qm *QueueMonitor) updateQueueSize() {
	// Build Management API URL
	// Management API is typically on port 15672
	managementPort := qm.config.RabbitMQManagementPort
	if managementPort == "" {
		managementPort = "15672"
	}

	vhost := qm.config.RabbitMQVHost
	if vhost == "/" {
		vhost = "%2F" // URL encode for root vhost
	}

	url := fmt.Sprintf(
		"http://%s:%s/api/queues/%s/%s",
		qm.config.RabbitMQHost,
		managementPort,
		vhost,
		qm.config.RabbitMQQueue,
	)

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		qm.logger.Debug("Failed to create queue monitor request", zap.Error(err))
		return
	}

	// Add basic auth
	req.SetBasicAuth(qm.config.RabbitMQUser, qm.config.RabbitMQPassword)

	resp, err := qm.httpClient.Do(req)
	if err != nil {
		qm.logger.Debug("Failed to query RabbitMQ Management API", zap.Error(err))
		// Set queue size to -1 to indicate unknown/unavailable
		metrics.QueueSize.Set(-1)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		qm.logger.Debug(
			"RabbitMQ Management API returned non-200 status",
			zap.Int("status", resp.StatusCode),
		)
		metrics.QueueSize.Set(-1)
		return
	}

	var queueInfo QueueInfo
	if err := json.NewDecoder(resp.Body).Decode(&queueInfo); err != nil {
		qm.logger.Debug("Failed to decode queue info", zap.Error(err))
		metrics.QueueSize.Set(-1)
		return
	}

	// Update metrics with total messages (ready + unacknowledged)
	totalMessages := float64(queueInfo.MessagesReady + queueInfo.MessagesUnacknowledged)
	metrics.QueueSize.Set(totalMessages)

	qm.logger.Debug(
		"Queue size updated",
		zap.String("queue", qm.config.RabbitMQQueue),
		zap.Int("messages_ready", queueInfo.MessagesReady),
		zap.Int("messages_unacknowledged", queueInfo.MessagesUnacknowledged),
		zap.Float64("total", totalMessages),
	)
}




