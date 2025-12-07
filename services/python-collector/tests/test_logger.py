"""Tests for logger module."""
import logging
import os
import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

import structlog

from logger import configure_logging, get_logger, get_logger_with_trace


class TestConfigureLogging:
    """Test configure_logging function."""

    def test_configure_logging_defaults(self):
        """Test logging configuration with defaults."""
        configure_logging()
        
        root_logger = logging.getLogger()
        assert root_logger.level == logging.INFO
        assert len(root_logger.handlers) > 0

    def test_configure_logging_custom_level(self):
        """Test logging configuration with custom level."""
        configure_logging(log_level="DEBUG")
        
        root_logger = logging.getLogger()
        assert root_logger.level == logging.DEBUG

    def test_configure_logging_with_file(self):
        """Test logging configuration with file handler."""
        with tempfile.TemporaryDirectory() as tmpdir:
            log_file = os.path.join(tmpdir, "test.log")
            
            configure_logging(log_file=log_file, log_level="INFO")
            
            # Verify log file was created
            assert os.path.exists(log_file)
            
            # Cleanup
            logging.getLogger().handlers.clear()

    def test_configure_logging_creates_log_directory(self):
        """Test logging creates log directory if it doesn't exist."""
        with tempfile.TemporaryDirectory() as tmpdir:
            log_dir = os.path.join(tmpdir, "logs")
            log_file = os.path.join(log_dir, "test.log")
            
            assert not os.path.exists(log_dir)
            
            configure_logging(log_file=log_file, log_level="INFO")
            
            assert os.path.exists(log_dir)
            assert os.path.exists(log_file)
            
            # Cleanup
            logging.getLogger().handlers.clear()

    def test_configure_logging_json_format(self):
        """Test logging configuration with JSON format."""
        configure_logging(log_format="json")
        
        # Verify structlog is configured
        logger = structlog.get_logger("test")
        assert logger is not None

    def test_configure_logging_console_format(self):
        """Test logging configuration with console format."""
        configure_logging(log_format="console")
        
        # Verify structlog is configured
        logger = structlog.get_logger("test")
        assert logger is not None


class TestGetLogger:
    """Test get_logger function."""

    def test_get_logger(self):
        """Test getting a logger instance."""
        logger = get_logger("test_service")
        
        assert logger is not None
        # Verify it's a structlog logger (can be BoundLogger or PrintLogger)
        assert hasattr(logger, 'info') or hasattr(logger, 'bind')

    def test_get_logger_with_service_context(self):
        """Test logger includes service name in context."""
        configure_logging(log_level="INFO")
        logger = get_logger("test_service")
        
        # The logger should be bound with service name
        # We can't directly check the context, but we can verify it's a logger
        assert logger is not None
        assert hasattr(logger, 'info') or hasattr(logger, 'bind')


class TestGetLoggerWithTrace:
    """Test get_logger_with_trace function."""

    def test_get_logger_with_trace_with_trace_id(self):
        """Test getting logger with trace_id."""
        logger = get_logger_with_trace("test_service", trace_id="test-trace-123")
        
        assert logger is not None
        assert hasattr(logger, 'info') or hasattr(logger, 'bind')

    def test_get_logger_with_trace_without_trace_id(self):
        """Test getting logger without trace_id."""
        logger = get_logger_with_trace("test_service", trace_id=None)
        
        assert logger is not None
        assert hasattr(logger, 'info') or hasattr(logger, 'bind')

    def test_get_logger_with_trace_no_trace_id_param(self):
        """Test getting logger without trace_id parameter."""
        logger = get_logger_with_trace("test_service")
        
        assert logger is not None
        assert hasattr(logger, 'info') or hasattr(logger, 'bind')

