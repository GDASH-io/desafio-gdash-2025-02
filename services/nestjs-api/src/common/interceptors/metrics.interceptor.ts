import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { MetricsService } from '../../modules/metrics/metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(
    @Inject(forwardRef(() => MetricsService))
    private readonly metricsService: MetricsService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, route } = request;
    const routePath = route?.path || request.url;

    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = (Date.now() - startTime) / 1000;
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode || 200;

        this.metricsService.recordRequestDuration(
          method,
          routePath,
          statusCode,
          duration,
        );
        this.metricsService.recordRequestTotal(method, routePath, statusCode);
      }),
      catchError((error) => {
        const duration = (Date.now() - startTime) / 1000;
        const statusCode = error.status || 500;

        this.metricsService.recordRequestDuration(
          method,
          routePath,
          statusCode,
          duration,
        );
        this.metricsService.recordRequestTotal(method, routePath, statusCode);

        return throwError(() => error);
      }),
    );
  }
}

