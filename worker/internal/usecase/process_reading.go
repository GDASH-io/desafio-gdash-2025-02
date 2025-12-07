package usecase

import (
	"context"
	"encoding/json"

	httpadapter "worker/internal/adapters/http"

	"github.com/rs/zerolog/log"
)

type Processor struct {
	backend *httpadapter.BackendClient
}

func NewProcessor(backend *httpadapter.BackendClient) *Processor {
	return &Processor{
		backend: backend,
	}
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func previewString(b []byte, max int) string {
	if len(b) == 0 {
		return ""
	}
	n := min(len(b), max)
	return string(b[:n])
}

func (p *Processor) ProcessMessage(ctx context.Context, body []byte) error {
	// log payload preview to help debugging (avoid huge logs)
	pv := previewString(body, 1024)
	log.Info().Str("payload_preview", pv).Msg("Received message")

	var payload map[string]interface{}
	if err := json.Unmarshal(body, &payload); err != nil {
		log.Error().Err(err).Msg("invalid json payload - discarding message")
		// keep previous behavior: invalid JSON is discarded (no retry)
		return nil
	}

	w, err := p.normalize(payload)
	if err != nil {
		log.Error().Err(err).Msg("normalization failed - discarding message")
		// keep previous behavior: normalization errors are not retried
		return nil
	}

	// Enrich logger with insight preview if present
	logEntry := log.With()
	if w.Insights != nil {
		if w.Insights.TempAvg != nil {
			logEntry = logEntry.Float64("insight_temp_avg", *w.Insights.TempAvg)
		}
		if w.Insights.Trend != nil {
			logEntry = logEntry.Str("insight_trend", *w.Insights.Trend)
		}
		if w.Insights.Alert != nil {
			logEntry = logEntry.Str("insight_alert", *w.Insights.Alert)
		}
		if w.Insights.RawModelOutput != nil {
			// attach a short preview only
			short := (*w.Insights.RawModelOutput)
			if len(short) > 200 {
				short = short[:200]
			}
			logEntry = logEntry.Str("insight_raw_preview", short)
		}
	}
	logger := logEntry.Logger()
	logger.Info().Str("location", w.Location).Msg("processed reading (before send)")

	if p.backend != nil {
		if err := p.backend.SendWeather(ctx, w); err != nil {
			logger.Error().Err(err).Msg("backend send failed - requesting retry")
			// returning error causes the caller to Nack/Requeue (behavior preserved)
			return err
		}
	}

	logger.Info().Str("location", w.Location).Msg("processed and sent to backend")
	return nil
}
