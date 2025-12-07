package main

import (
	"context"
	"log"
	"os/signal"
	"syscall"
	"time"

	"worker/internal/app"
	"worker/internal/config"
	"worker/internal/infra/logger"
)

func main() {
	cfg := config.Load()
	logg := logger.New(cfg.LogLevel)

	svc, err := app.NewServer(cfg, logg)
	if err != nil {
		log.Fatalf("failed to init server: %v", err)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := svc.Start(ctx); err != nil {
		log.Fatalf("server start failed: %v", err)
	}

	<-ctx.Done()

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if err := svc.Stop(shutdownCtx); err != nil {
		log.Printf("graceful stop error: %v", err)
	}
}
