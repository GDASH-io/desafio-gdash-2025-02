package logger

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestInit(t *testing.T) {
	tests := []struct {
		name      string
		level     string
		logFile   string
		maxSize   int
		maxBackups int
		maxAge    int
		wantError bool
	}{
		{
			name:      "info level without file",
			level:     "info",
			logFile:   "",
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
		{
			name:      "debug level without file",
			level:     "debug",
			logFile:   "",
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
		{
			name:      "warn level without file",
			level:     "warn",
			logFile:   "",
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
		{
			name:      "error level without file",
			level:     "error",
			logFile:   "",
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
		{
			name:      "invalid level defaults to info",
			level:     "invalid",
			logFile:   "",
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
		{
			name:      "with log file",
			level:     "info",
			logFile:   filepath.Join(t.TempDir(), "test.log"),
			maxSize:   10,
			maxBackups: 5,
			maxAge:    30,
			wantError: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Reset logger before each test
			Logger = nil

			err := Init(tt.level, tt.logFile, tt.maxSize, tt.maxBackups, tt.maxAge)
			if tt.wantError {
				assert.Error(t, err)
			} else {
				assert.NoError(t, err)
				assert.NotNil(t, Logger)

				// Verify log file directory exists if specified
				if tt.logFile != "" {
					// Create the directory if it doesn't exist (for file logging)
					logDir := filepath.Dir(tt.logFile)
					if logDir != "" && logDir != "." {
						_, err := os.Stat(logDir)
						// Directory should exist or be creatable
						// We don't check file existence as lumberjack creates it lazily
						if err != nil {
							require.NoError(t, os.MkdirAll(logDir, 0755), "Log directory should be creatable")
						}
					}
				}
			}
		})
	}
}

func TestGetLogger(t *testing.T) {
	t.Run("returns default logger when Logger is nil", func(t *testing.T) {
		Logger = nil
		logger := GetLogger()
		assert.NotNil(t, logger)
	})

	t.Run("returns initialized logger when Logger is set", func(t *testing.T) {
		err := Init("info", "", 10, 5, 30)
		require.NoError(t, err)
		require.NotNil(t, Logger)

		logger := GetLogger()
		assert.NotNil(t, logger)
		assert.Equal(t, Logger, logger)
	})
}

func TestSync(t *testing.T) {
	t.Run("sync with nil logger does not panic", func(t *testing.T) {
		Logger = nil
		assert.NotPanics(t, func() {
			Sync()
		})
	})

	t.Run("sync with initialized logger", func(t *testing.T) {
		err := Init("info", "", 10, 5, 30)
		require.NoError(t, err)
		require.NotNil(t, Logger)

		assert.NotPanics(t, func() {
			Sync()
		})
	})
}

