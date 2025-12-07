import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, finalize } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

import { Logger } from '@nestjs/common';

@Injectable()
export class TraceInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TraceInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Log incoming request
    const method = request.method;
    const url = request.url;
    this.logger.log(`📥 ${method} ${url} - Requisição recebida`);

    // Get or generate trace_id
    const traceId =
      request.headers['x-trace-id'] ||
      request.headers['x-request-id'] ||
      uuidv4();

    // Add trace_id to request
    request.traceId = traceId;

    // Store trace_id in global context for use in services
    (global as any).currentTraceId = traceId;

    // Add trace_id to response headers
    response.setHeader('X-Trace-Id', traceId);

    // Add trace_id to logger context
    if (request.logger) {
      request.logger = request.logger.child({ trace_id: traceId });
    }

    const startTime = Date.now();
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        this.logger.log(`✅ ${method} ${url} - Resposta enviada em ${duration}ms`);
      }),
      finalize(() => {
        // Clean up global trace_id after request
        delete (global as any).currentTraceId;
      }),
    );
  }
}

