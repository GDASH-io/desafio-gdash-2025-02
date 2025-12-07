import { Injectable, Inject } from '@nestjs/common';
import { Connection } from 'mongoose';
import { MetricsService } from '../../modules/metrics/metrics.service';

@Injectable()
export class DatabaseMetricsUtil {
  constructor(
    @Inject('DATABASE_CONNECTION') private connection: Connection,
    private metricsService: MetricsService,
  ) {}

  // Wrap Mongoose queries to measure duration
  static measureQuery<T>(
    collection: string,
    operation: string,
    queryFn: () => Promise<T>,
    metricsService: MetricsService,
  ): Promise<T> {
    const startTime = Date.now();

    return queryFn()
      .then((result) => {
        const duration = (Date.now() - startTime) / 1000;
        metricsService.recordQueryDuration(collection, operation, 'success', duration);
        metricsService.recordQueryTotal(collection, operation, 'success');
        return result;
      })
      .catch((error) => {
        const duration = (Date.now() - startTime) / 1000;
        metricsService.recordQueryDuration(collection, operation, 'error', duration);
        metricsService.recordQueryTotal(collection, operation, 'error');
        throw error;
      });
  }
}




