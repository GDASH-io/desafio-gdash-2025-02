package backoff

import (
	"time"

	"github.com/cenkalti/backoff/v4"
)

func NewDefaultBackoff() backoff.BackOff {
	b := backoff.NewExponentialBackOff()
	b.InitialInterval = 500 * time.Millisecond
	b.RandomizationFactor = 0.5
	b.Multiplier = 2
	b.MaxInterval = 15 * time.Second
	b.MaxElapsedTime = 0
	b.Reset()
	return b
}

func Retry(operation backoff.Operation, bo backoff.BackOff) error {
	return backoff.Retry(operation, bo)
}
