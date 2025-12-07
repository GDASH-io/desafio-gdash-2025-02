package rabbitmq

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"strings"
	"time"

	"github.com/gdash/go-worker/config"
	"github.com/gdash/go-worker/internal/logger"
	"github.com/gdash/go-worker/internal/metrics"
	amqp "github.com/rabbitmq/amqp091-go"
	"go.uber.org/zap"
)

// Consumer handles RabbitMQ message consumption
type Consumer struct {
	conn    *amqp.Connection
	channel *amqp.Channel
	queue   string
	dlqName string
	config  *config.Config
	logger  *zap.Logger
}

// NewConsumer creates a new RabbitMQ consumer
func NewConsumer(cfg *config.Config) (*Consumer, error) {
	// Encode vhost properly for URL (e.g., "/" becomes "%2F")
	vhost := strings.TrimSpace(cfg.RabbitMQVHost)
	if vhost == "" {
		vhost = "/"
	}
	encodedVHost := url.PathEscape(vhost)
	if encodedVHost == "" {
		encodedVHost = "%2F" // Default vhost "/"
	}
	
	connURL := fmt.Sprintf(
		"amqp://%s:%s@%s:%s/%s",
		url.PathEscape(cfg.RabbitMQUser),
		url.PathEscape(cfg.RabbitMQPassword),
		cfg.RabbitMQHost,
		cfg.RabbitMQPort,
		encodedVHost,
	)

	conn, err := amqp.Dial(connURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to RabbitMQ: %w", err)
	}

	channel, err := conn.Channel()
	if err != nil {
		conn.Close()
		return nil, fmt.Errorf("failed to open channel: %w", err)
	}

	// Declare Dead Letter Queue (DLQ)
	dlqName := cfg.RabbitMQQueue + "_dlq"
	_, err = channel.QueueDeclare(
		dlqName, // name
		true,    // durable
		false,   // delete when unused
		false,   // exclusive
		false,   // no-wait
		nil,     // arguments
	)
	if err != nil {
		channel.Close()
		conn.Close()
		return nil, fmt.Errorf("failed to declare DLQ: %w", err)
	}

	// Try to declare main queue with Dead Letter Queue configuration
	// If queue already exists without DLQ, use QueueDeclarePassive to verify it exists
	_, err = channel.QueueDeclare(
		cfg.RabbitMQQueue, // name
		true,              // durable
		false,             // delete when unused
		false,             // exclusive
		false,             // no-wait
		amqp.Table{
			"x-dead-letter-exchange":   "", // Use default exchange
			"x-dead-letter-routing-key": dlqName,
		},
	)
	if err != nil {
		// If queue exists with different args, try passive declaration to verify it exists
		errStr := err.Error()
		if errStr != "" && (strings.Contains(errStr, "PRECONDITION_FAILED") || strings.Contains(errStr, "inequivalent")) {
			// Queue exists but with different arguments, verify it exists and continue
			_, passiveErr := channel.QueueDeclarePassive(
				cfg.RabbitMQQueue, // name
				true,              // durable
				false,             // delete when unused
				false,             // exclusive
				false,             // no-wait
				nil,               // arguments - don't check args
			)
			if passiveErr != nil {
				channel.Close()
				conn.Close()
				return nil, fmt.Errorf("queue exists with incompatible arguments. Please delete the queue '%s' and restart: %w", cfg.RabbitMQQueue, err)
			}
			// Queue exists, continue without DLQ (will work but messages won't go to DLQ on failure)
			logger.GetLogger().Warn("Queue exists without DLQ configuration. Continuing without Dead Letter Queue support.")
		} else {
			channel.Close()
			conn.Close()
			return nil, fmt.Errorf("failed to declare queue: %w", err)
		}
	}

	// Set QoS to prefetch only one message at a time per worker
	err = channel.Qos(
		1,     // prefetch count
		0,     // prefetch size
		false, // global
	)
	if err != nil {
		channel.Close()
		conn.Close()
		return nil, fmt.Errorf("failed to set QoS: %w", err)
	}

	return &Consumer{
		conn:    conn,
		channel: channel,
		queue:   cfg.RabbitMQQueue,
		dlqName: dlqName,
		config:  cfg,
		logger:  logger.GetLogger(),
	}, nil
}

// MessageHandler handles a single message
type MessageHandler func([]byte, string) error // []byte is message body, string is trace_id

// StartConsuming starts consuming messages from the queue
func (c *Consumer) StartConsuming(handler MessageHandler) error {
	msgs, err := c.channel.Consume(
		c.queue, // queue
		"",      // consumer
		false,   // auto-ack
		false,   // exclusive
		false,   // no-local
		false,   // no-wait
		nil,     // args
	)
	if err != nil {
		return fmt.Errorf("failed to register consumer: %w", err)
	}

	c.logger.Info("Started consuming messages", zap.String("queue", c.queue))

	// Process messages
	for msg := range msgs {
		c.logger.Debug(
			"Received message",
			zap.String("message_id", msg.MessageId),
			zap.Int("delivery_tag", int(msg.DeliveryTag)),
		)

		// Process message in a goroutine for concurrency
		go func(delivery amqp.Delivery) {
			if err := c.processMessage(delivery, handler); err != nil {
				c.logger.Error(
					"Failed to process message",
					zap.Error(err),
					zap.Int("delivery_tag", int(delivery.DeliveryTag)),
				)
			}
		}(msg)
	}

	return nil
}

// processMessage processes a single message with retry logic
func (c *Consumer) processMessage(delivery amqp.Delivery, handler MessageHandler) error {
	var lastErr error
	startTime := time.Now()

	for attempt := 0; attempt < c.config.MaxRetries; attempt++ {
			if attempt > 0 {
				// Exponential backoff: RetryDelay * 2^(attempt-1)
				// Example with RetryDelay=5s: 5s, 10s, 20s, 40s...
				backoffDelay := c.config.RetryDelay * time.Duration(1<<uint(attempt-1))
				c.logger.Warn(
					"Retrying message processing with exponential backoff",
					zap.Int("attempt", attempt+1),
					zap.Int("max_retries", c.config.MaxRetries),
					zap.Duration("backoff_delay", backoffDelay),
					zap.Int("delivery_tag", int(delivery.DeliveryTag)),
				)
				// Record retry metric
				metrics.MessagesRetriedTotal.Inc()
				time.Sleep(backoffDelay)
			}

		// Validate message
		if len(delivery.Body) == 0 {
			lastErr = errors.New("empty message body")
			break
		}

		// Extract trace_id from message headers
		var traceID string
		if delivery.Headers != nil {
			if traceIDValue, ok := delivery.Headers["trace_id"].(string); ok {
				traceID = traceIDValue
			}
		}

		// Try to parse as JSON to validate and check for trace_id in body
		var jsonData map[string]interface{}
		if err := json.Unmarshal(delivery.Body, &jsonData); err != nil {
			lastErr = fmt.Errorf("invalid JSON: %w", err)
			break
		}

		// If no trace_id in headers, try to extract from message body
		if traceID == "" {
			if traceIDValue, ok := jsonData["trace_id"].(string); ok {
				traceID = traceIDValue
			}
		}

		// Create logger with trace_id context if available
		loggerWithTrace := c.logger
		if traceID != "" {
			loggerWithTrace = c.logger.With(zap.String("trace_id", traceID))
			loggerWithTrace.Debug("Processing message with trace_id", zap.String("trace_id", traceID))
		}

		// Call handler with trace_id
		if err := handler(delivery.Body, traceID); err != nil {
			lastErr = err
			continue
		}

		// Success - acknowledge message
		if err := delivery.Ack(false); err != nil {
			c.logger.Error("Failed to acknowledge message", zap.Error(err))
			return err
		}

		// Record success metrics
		duration := time.Since(startTime).Seconds()
		metrics.MessageProcessingDuration.WithLabelValues("success").Observe(duration)
		metrics.MessagesProcessedTotal.WithLabelValues("success").Inc()

		c.logger.Info(
			"Message processed successfully",
			zap.Int("delivery_tag", int(delivery.DeliveryTag)),
			zap.Int("attempt", attempt+1),
			zap.Duration("duration", time.Since(startTime)),
		)

		return nil
	}

	// Failed after all retries - send to Dead Letter Queue
	// By not requeuing, RabbitMQ will automatically route this message to DLQ
	// based on x-dead-letter-exchange and x-dead-letter-routing-key configured
	duration := time.Since(startTime).Seconds()
	metrics.MessageProcessingDuration.WithLabelValues("failed").Observe(duration)
	metrics.MessagesProcessedTotal.WithLabelValues("failed").Inc()
	metrics.MessagesFailedTotal.Inc()

	c.logger.Error(
		"Message processing failed after all retries - sending to DLQ",
		zap.Error(lastErr),
		zap.Int("delivery_tag", int(delivery.DeliveryTag)),
		zap.String("dlq", c.dlqName),
		zap.Duration("duration", time.Since(startTime)),
	)

	// Reject message without requeue - RabbitMQ will route to DLQ
	if err := delivery.Nack(false, false); err != nil {
		c.logger.Error("Failed to reject message for DLQ", zap.Error(err))
		return err
	}

	return lastErr
}

// Close closes the consumer connection
func (c *Consumer) Close() error {
	var errs []error

	if c.channel != nil {
		if err := c.channel.Close(); err != nil {
			errs = append(errs, fmt.Errorf("failed to close channel: %w", err))
		}
	}

	if c.conn != nil {
		if err := c.conn.Close(); err != nil {
			errs = append(errs, fmt.Errorf("failed to close connection: %w", err))
		}
	}

	if len(errs) > 0 {
		return fmt.Errorf("errors closing consumer: %v", errs)
	}

	c.logger.Info("Consumer closed successfully")
	return nil
}

// IsConnected checks if the consumer is connected
func (c *Consumer) IsConnected() bool {
	return c.conn != nil && !c.conn.IsClosed() && c.channel != nil && !c.channel.IsClosed()
}


