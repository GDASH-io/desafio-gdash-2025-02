import { Schema } from 'mongoose';
import { MetricsService } from '../../modules/metrics/metrics.service';

// This will be injected later via module configuration
let metricsServiceInstance: MetricsService | null = null;

export function setMetricsService(metricsService: MetricsService) {
  metricsServiceInstance = metricsService;
}

export function mongooseMetricsPlugin(schema: Schema) {
  // Pre-hook for all query operations to set start time
  schema.pre(/^(find|count|distinct|aggregate|update|delete|remove)/i, function (next) {
    (this as any).__metricsStartTime = Date.now();
    next();
  });

  // Post-hook for query operations
  schema.post(/^(find|count|distinct|aggregate|update|delete|remove)/i, function (result: any, error: any) {
    if (!metricsServiceInstance) {
      return;
    }

    const startTime = (this as any).__metricsStartTime;
    if (!startTime) {
      return;
    }

    const duration = (Date.now() - startTime) / 1000;
    const collection = schema.get('collection') || 'unknown';
    
    // Extract operation from query method name
    const methodName = (this as any).op || '';
    let normalizedOperation = 'unknown';
    
    if (methodName.match(/find/i)) {
      normalizedOperation = 'find';
    } else if (methodName.match(/count/i)) {
      normalizedOperation = 'count';
    } else if (methodName.match(/distinct/i)) {
      normalizedOperation = 'distinct';
    } else if (methodName.match(/aggregate/i)) {
      normalizedOperation = 'aggregate';
    } else if (methodName.match(/update/i)) {
      normalizedOperation = 'update';
    } else if (methodName.match(/delete|remove/i)) {
      normalizedOperation = 'delete';
    }

    const status = error ? 'error' : 'success';

    try {
      metricsServiceInstance.recordQueryDuration(
        collection,
        normalizedOperation,
        status,
        duration,
      );
      metricsServiceInstance.recordQueryTotal(collection, normalizedOperation, status);
    } catch (err) {
      // Silently fail to avoid breaking the query
    }
  });

  // Pre-hook for save operations
  schema.pre('save', function (next) {
    (this as any).__metricsStartTime = Date.now();
    next();
  });

  // Post-hook for save operations
  schema.post('save', function (error: any) {
    if (!metricsServiceInstance) {
      return;
    }

    const startTime = (this as any).__metricsStartTime;
    if (!startTime) {
      return;
    }

    const duration = (Date.now() - startTime) / 1000;
    const collection = schema.get('collection') || 'unknown';
    const status = error ? 'error' : 'success';

    try {
      metricsServiceInstance.recordQueryDuration(collection, 'save', status, duration);
      metricsServiceInstance.recordQueryTotal(collection, 'save', status);
    } catch (err) {
      // Silently fail
    }
  });

  // Pre-hook for create operations
  schema.pre('insertMany', function (next) {
    (this as any).__metricsStartTime = Date.now();
    next();
  });

  // Post-hook for create operations
  schema.post('insertMany', function (result: any, error: any) {
    if (!metricsServiceInstance) {
      return;
    }

    const startTime = (this as any).__metricsStartTime;
    if (!startTime) {
      return;
    }

    const duration = (Date.now() - startTime) / 1000;
    const collection = schema.get('collection') || 'unknown';
    const status = error ? 'error' : 'success';

    try {
      metricsServiceInstance.recordQueryDuration(collection, 'create', status, duration);
      metricsServiceInstance.recordQueryTotal(collection, 'create', status);
    } catch (err) {
      // Silently fail
    }
  });
}

