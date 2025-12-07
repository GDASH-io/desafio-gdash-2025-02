import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { PinoLoggerService } from './common/logger/pino-logger.service';
import { TraceInterceptor } from './common/interceptors/trace.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Use Pino logger for structured JSON logging
  const loggerService = app.get(PinoLoggerService);
  app.useLogger(loggerService);

  const pinoLogger = loggerService.getLogger();

  // Security - Helmet (temporarily disabled for debugging)
  // const helmet = require('helmet');
  // app.use(
  //   helmet({
  //     contentSecurityPolicy: {
  //       directives: {
  //         defaultSrc: ["'self'"],
  //         styleSrc: ["'self'", "'unsafe-inline'"],
  //         scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  //         imgSrc: ["'self'", 'data:', 'https:'],
  //       },
  //     },
  //     crossOriginEmbedderPolicy: false,
  //   }),
  // );
  pinoLogger.warn({ context: 'Bootstrap' }, '⚠️ Helmet temporarily DISABLED for debugging');

  // CORS - Allow all origins in development
  const isDevelopment = process.env.NODE_ENV !== 'production';
  if (isDevelopment) {
    app.enableCors({
      origin: true, // Allow all origins in development
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Trace-Id', 'X-Request-Id', 'Accept'],
      exposedHeaders: ['X-Trace-Id', 'X-Request-Id'],
    });
    pinoLogger.info({ context: 'Bootstrap' }, 'CORS: Development mode - All origins allowed');
  } else {
    const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
    app.enableCors({
      origin: corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Trace-Id', 'X-Request-Id', 'Accept'],
      exposedHeaders: ['X-Trace-Id', 'X-Request-Id'],
    });
    pinoLogger.info({ context: 'Bootstrap' }, `CORS: Production mode - Allowed origin: ${corsOrigin}`);
  }

  // Explicitly configure body parser with limits and timeout
  const express = require('express');
  app.use(express.json({ 
    limit: '10mb',
    verify: (req: any, res: any, buf: Buffer) => {
      pinoLogger.info({ context: 'BodyParser', size: buf.length }, 'Body received, parsing...');
    }
  }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Middleware to log ALL incoming requests AFTER body parser
  app.use((req: any, res: any, next: any) => {
    const startTime = Date.now();
    pinoLogger.info(
      { 
        context: 'RequestMiddleware',
        method: req.method,
        url: req.url,
        contentType: req.headers['content-type'],
        contentLength: req.headers['content-length'],
        body: req.body ? JSON.stringify(req.body).substring(0, 200) : 'no body',
      },
      `📥 ${req.method} ${req.url} - Request received (body parsed)`
    );
    
    // Log when request finishes
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      pinoLogger.info(
        { 
          context: 'RequestMiddleware',
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
          duration,
        },
        `✅ ${req.method} ${req.url} - Response sent (${duration}ms)`
      );
    });
    
    next();
  });

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global trace interceptor for correlation IDs (BEFORE ValidationPipe)
  app.useGlobalInterceptors(new TraceInterceptor());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, // Re-enabled
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      skipMissingProperties: false,
      exceptionFactory: (errors) => {
        pinoLogger.warn({ context: 'ValidationPipe', errors }, 'Validation failed');
        return errors;
      },
    }),
  );

  // API prefix
  app.setGlobalPrefix('api');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('GDASH Weather Monitoring API')
    .setDescription(
      'API completa para sistema de monitoramento climático com IA. ' +
      'Inclui coleta de dados climáticos, análise inteligente, gestão de usuários ' +
      'e integração com APIs externas.',
    )
    .setVersion('1.0')
    .setContact('GDASH Team', 'https://gdash.com', 'support@gdash.com')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('weather', 'Endpoints para dados climáticos')
    .addTag('users', 'Endpoints para gestão de usuários')
    .addTag('auth', 'Endpoints de autenticação')
    .addTag('insights', 'Endpoints para insights de IA')
    .addTag('external-api', 'Endpoints para APIs externas (PokéAPI, Star Wars)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  
  try {
    await app.listen(port, '0.0.0.0');
    
    pinoLogger.info({ context: 'Bootstrap' }, `Application is running on: http://0.0.0.0:${port}`);
    pinoLogger.info({ context: 'Bootstrap' }, `Swagger documentation: http://localhost:${port}/api/docs`);
    pinoLogger.info({ context: 'Bootstrap' }, `Health check: http://localhost:${port}/api/health`);
    pinoLogger.info({ context: 'Bootstrap' }, `Prometheus metrics: http://localhost:${port}/api/metrics`);
  } catch (error) {
    pinoLogger.error({ context: 'Bootstrap', error }, 'Failed to start application');
    process.exit(1);
  }
}

bootstrap().catch((error) => {
  console.error('Bootstrap error:', error);
  process.exit(1);
});
