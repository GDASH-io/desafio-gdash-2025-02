package httpadapter

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"worker/internal/domain"

	"github.com/cenkalti/backoff/v4"
	"github.com/rs/zerolog/log"
)

type BackendClient struct {
	baseURL string
	secret  string
	client  *http.Client
}

func NewBackendClient(baseURL, secret string) *BackendClient {
	return &BackendClient{
		baseURL: baseURL,
		secret:  secret,
		client: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

func (b *BackendClient) SendWeather(ctx context.Context, w *domain.WeatherLog) error {
	payload, err := json.Marshal(w)
	if err != nil {
		return fmt.Errorf("marshal payload: %w", err)
	}

	url := b.baseURL + "/api/weather/logs"

	if w.Insights != nil {
		log.Info().Str("location", w.Location).Msg("sending weather log with insights to backend")
	} else {
		log.Info().Str("location", w.Location).Msg("sending weather log (no insights) to backend")
	}

	op := func() error {
		req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewBuffer(payload))
		if err != nil {
			return err
		}

		req.Header.Set("Content-Type", "application/json")
		if b.secret != "" {
			req.Header.Set("x-worker-secret", b.secret)
		}
		if w.Insights != nil {
			req.Header.Set("x-insights-present", "true")
		}

		resp, err := b.client.Do(req)
		if err != nil {
			log.Error().Err(err).Msg("backend POST failed")
			return err
		}
		defer resp.Body.Close()

		if resp.StatusCode >= 500 {
			return fmt.Errorf("backend error %d", resp.StatusCode)
		}
		if resp.StatusCode >= 400 {
			log.Warn().Msgf("backend rejected %d (not retriable)", resp.StatusCode)
			return backoff.Permanent(fmt.Errorf("backend bad request %d", resp.StatusCode))
		}

		return nil
	}

	bo := backoff.NewExponentialBackOff()
	bo.InitialInterval = 500 * time.Millisecond
	bo.MaxInterval = 10 * time.Second
	bo.MaxElapsedTime = 0

	if err := backoff.Retry(op, backoff.WithContext(bo, ctx)); err != nil {
		return err
	}

	log.Info().Str("location", w.Location).Msg("sent to backend")

	return nil
}
