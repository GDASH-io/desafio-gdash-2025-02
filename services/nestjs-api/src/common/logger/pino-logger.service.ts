import { Injectable, LoggerService } from '@nestjs/common';
import pino from 'pino';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PinoLoggerService implements LoggerService {
  private readonly logger: pino.Logger;

  constructor(private configService: ConfigService) {
    const logLevel = this.configService.get<string>('LOG_LEVEL') || 'info';
    const logFile = this.configService.get<string>('LOG_FILE');
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';

    // Create pino logger
    const streams: pino.StreamEntry[] = [
      {
        level: logLevel as pino.Level,
        stream: pino.destination({
          dest: 1, // stdout
          sync: false,
        }),
      },
    ];

    // Add file stream if LOG_FILE is configured
    if (logFile) {
      streams.push({
        level: logLevel as pino.Level,
        stream: pino.destination({
          dest: logFile,
          sync: false,
          append: true,
        }),
      });
    }

    this.logger = pino(
      {
        level: logLevel,
        formatters: {
          level: (label) => {
            return { level: label.toUpperCase() };
          },
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        base: {
          service: 'nestjs-api',
        },
        serializers: {
          err: pino.stdSerializers.err,
          req: pino.stdSerializers.req,
          res: pino.stdSerializers.res,
        },
        // Use pretty print in development, JSON in production
        transport:
          nodeEnv === 'development'
            ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
              },
            }
            : undefined,
      },
      pino.multistream(streams),
    );
  }

  log(message: any, context?: string, traceId?: string) {
    this.logger.info(
      { context, trace_id: traceId },
      typeof message === 'string' ? message : JSON.stringify(message),
    );
  }

  error(message: any, trace?: string, context?: string, traceId?: string) {
    this.logger.error(
      {
        context,
        trace,
        trace_id: traceId,
        err: message instanceof Error ? message : undefined,
      },
      typeof message === 'string'
        ? message
        : message instanceof Error
          ? message.message
          : JSON.stringify(message),
    );
  }

  warn(message: any, context?: string, traceId?: string) {
    this.logger.warn(
      { context, trace_id: traceId },
      typeof message === 'string' ? message : JSON.stringify(message),
    );
  }

  debug(message: any, context?: string, traceId?: string) {
    this.logger.debug(
      { context, trace_id: traceId },
      typeof message === 'string' ? message : JSON.stringify(message),
    );
  }

  verbose(message: any, context?: string, traceId?: string) {
    this.logger.trace(
      { context, trace_id: traceId },
      typeof message === 'string' ? message : JSON.stringify(message),
    );
  }

  getLogger(): pino.Logger {
    return this.logger;
  }
}




