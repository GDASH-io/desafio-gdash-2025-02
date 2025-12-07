package app

import (
	"context"

	"github.com/rabbitmq/amqp091-go"
	"github.com/rs/zerolog"

	httpadapter "worker/internal/adapters/http"
	"worker/internal/adapters/rabbitmq"
	"worker/internal/config"
	"worker/internal/usecase"
)

type Server struct {
	cfg       *config.Config
	log       zerolog.Logger
	rabbit    *rabbitmq.Consumer
	processor *usecase.Processor
}

func NewServer(cfg *config.Config, log zerolog.Logger) (*Server, error) {
	rabbit := rabbitmq.NewConsumer(
		cfg.RabbitURL,
		cfg.RabbitExchange,
		cfg.RabbitQueue,
		cfg.RabbitKey,
		cfg.Prefetch,
	)

	backend := httpadapter.NewBackendClient(cfg.BackendURL, cfg.WorkerSecret)

	processor := usecase.NewProcessor(backend)

	httpadapter.StartMetricsServer(cfg.MetricsPort)

	return &Server{
		cfg:       cfg,
		log:       log,
		rabbit:    rabbit,
		processor: processor,
	}, nil
}

func (s *Server) Start(ctx context.Context) error {
	s.log.Info().Msg("Starting worker...")

	if err := s.rabbit.ConnectWithRetry(ctx); err != nil {
		return err
	}

	deliveries := make(chan amqp091.Delivery)

	go func() {
		if err := s.rabbit.StartConsumer(ctx, deliveries); err != nil {
			s.log.Error().Err(err).Msg("Consumer stopped unexpected")
		}
	}()

	s.log.Info().Msg("Worker loop running")

	for {
		select {
		case <-ctx.Done():
			return nil
		case d, ok := <-deliveries:
			if !ok {
				return nil
			}
			err := s.processor.ProcessMessage(ctx, d.Body)
			if err != nil {
				_ = d.Nack(false, true)
			} else {
				_ = d.Ack(false)
			}
		}
	}
}

func (s *Server) Stop(ctx context.Context) error {
	return s.rabbit.Close()
}
