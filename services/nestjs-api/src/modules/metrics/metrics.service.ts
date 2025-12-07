import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly register: Registry;

  private readonly httpRequestDuration: Histogram<string>;
  private readonly httpRequestTotal: Counter<string>;
  private readonly httpRequestErrors: Counter<string>;
  private readonly databaseQueryDuration: Histogram<string>;
  private readonly databaseQueryTotal: Counter<string>;

  constructor() {
    this.register = new Registry();
    collectDefaultMetrics({ register: this.register });

    // HTTP Request Duration Histogram
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
      registers: [this.register],
    });

    // HTTP Request Total Counter
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    // HTTP Request Errors Counter
    this.httpRequestErrors = new Counter({
      name: 'http_requests_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    // Database Query Duration Histogram
    this.databaseQueryDuration = new Histogram({
      name: 'mongodb_query_duration_seconds',
      help: 'Duration of MongoDB queries in seconds',
      labelNames: ['collection', 'operation', 'status'],
      buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [this.register],
    });

    // Database Query Total Counter
    this.databaseQueryTotal = new Counter({
      name: 'mongodb_queries_total',
      help: 'Total number of MongoDB queries',
      labelNames: ['collection', 'operation', 'status'],
      registers: [this.register],
    });
  }

  async getMetrics(): Promise<string> {
    return this.register.metrics();
  }

  // Methods to record metrics
  recordRequestDuration(method: string, route: string, statusCode: number, duration: number) {
    this.httpRequestDuration
      .labels(method, route, statusCode.toString())
      .observe(duration);
  }

  recordRequestTotal(method: string, route: string, statusCode: number) {
    this.httpRequestTotal.labels(method, route, statusCode.toString()).inc();

    if (statusCode >= 400) {
      this.httpRequestErrors.labels(method, route, statusCode.toString()).inc();
    }
  }

  // Methods to record database query metrics
  recordQueryDuration(
    collection: string,
    operation: string,
    status: 'success' | 'error',
    duration: number,
  ) {
    this.databaseQueryDuration
      .labels(collection, operation, status)
      .observe(duration);
  }

  recordQueryTotal(
    collection: string,
    operation: string,
    status: 'success' | 'error',
  ) {
    this.databaseQueryTotal.labels(collection, operation, status).inc();
  }
}

