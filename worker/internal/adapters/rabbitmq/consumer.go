package rabbitmq

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/cenkalti/backoff/v4"
	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/rs/zerolog/log"
)

type Consumer struct {
	url         string
	conn        *amqp.Connection
	channel     *amqp.Channel
	queue       string
	exchange    string
	routingKey  string
	prefetch    int
	notifyClose chan *amqp.Error
}

func NewConsumer(url, exchange, queue, routingKey string, prefetch int) *Consumer {
	return &Consumer{
		url:        url,
		exchange:   exchange,
		queue:      queue,
		routingKey: routingKey,
		prefetch:   prefetch,
	}
}

func (c *Consumer) ConnectWithRetry(ctx context.Context) error {
	bo := backoff.NewExponentialBackOff()
	bo.InitialInterval = 500 * time.Millisecond
	bo.MaxInterval = 10 * time.Second
	bo.MaxElapsedTime = 0
	bo.Reset()

	op := func() error {
		select {
		case <-ctx.Done():
			return ctx.Err()
		default:
		}

		conn, err := amqp.Dial(c.url)
		if err != nil {
			log.Error().Err(err).Msg("rabbitmq dial failed")
			return err
		}

		ch, err := conn.Channel()
		if err != nil {
			_ = conn.Close()
			log.Error().Err(err).Msg("rabbitmq channel failed")
			return err
		}

		err = ch.ExchangeDeclare(
			c.exchange,
			"direct",
			true,
			false,
			false,
			false,
			nil,
		)
		if err != nil {
			_ = ch.Close()
			_ = conn.Close()
			log.Error().Err(err).Msg("rabbitmq ExchangeDeclare failed")
			return err
		}

		q, err := ch.QueueDeclare(
			c.queue,
			true,
			false,
			false,
			false,
			nil,
		)
		if err != nil {
			_ = ch.Close()
			_ = conn.Close()
			log.Error().Err(err).Msg("rabbitmq QueueDeclare failed")
			return err
		}
		log.Info().Str("queue", c.queue).Msg("Queue declared successfully")

		err = ch.QueueBind(
			q.Name,
			c.routingKey,
			c.exchange,
			false,
			nil,
		)
		if err != nil {
			_ = ch.Close()
			_ = conn.Close()
			log.Error().Err(err).Msg("rabbitmq QueueBind failed")
			return err
		}
		log.Info().Str("queue", c.queue).Str("exchange", c.exchange).Msg("Queue bound to exchange successfully")

		if err := ch.Qos(c.prefetch, 0, false); err != nil {
			_ = ch.Close()
			_ = conn.Close()
			log.Error().Err(err).Msg("rabbitmq qos failed")
			return err
		}

		c.conn = conn
		c.channel = ch
		c.notifyClose = make(chan *amqp.Error, 1)
		c.conn.NotifyClose(c.notifyClose)
		log.Info().Msg("connected to RabbitMQ")
		return nil
	}

	return backoff.Retry(op, backoff.WithContext(bo, ctx))
}

func (c *Consumer) StartConsumer(ctx context.Context, out chan<- amqp.Delivery) error {
	if c.channel == nil {
		return errors.New("consumer not connected; call ConnectWithRetry first")
	}

	msgs, err := c.channel.Consume(c.queue, "", false, false, false, false, nil)
	if err != nil {
		return err
	}

	for {
		select {
		case d, ok := <-msgs:
			if !ok {
				log.Warn().Msg("delivery channel closed, attempting reconnect")
				c.channel = nil
				if err := c.ConnectWithRetry(ctx); err != nil {
					return err
				}
				msgs, _ = c.channel.Consume(c.queue, "", false, false, false, false, nil)
				continue
			}
			out <- d

		case err := <-c.notifyClose:
			if err != nil {
				log.Error().Err(err).Msg("rabbitmq connection closed, reconnecting")
			} else {
				log.Warn().Msg("rabbitmq notifyClose received nil error")
			}
			c.channel = nil
			if err := c.ConnectWithRetry(ctx); err != nil {
				return err
			}
			msgs, _ = c.channel.Consume(c.queue, "", false, false, false, false, nil)

		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

func (c *Consumer) Close() error {
	if c.channel != nil {
		if err := c.channel.Close(); err != nil {
			log.Error().Err(err).Msg("failed to close rabbit channel")
		}
	}
	if c.conn != nil {
		if err := c.conn.Close(); err != nil {
			log.Error().Err(err).Msg("failed to close rabbit connection")
		}
	}
	return nil
}

func ParseMessage(body []byte, v interface{}) error {
	if len(body) == 0 {
		return errors.New("empty body")
	}
	return json.Unmarshal(body, v)
}
