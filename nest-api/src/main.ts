import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  try {
    logger.log('🚀 Iniciando aplicação NestJS...');

    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 3000);
    const nodeEnv = configService.get<string>('NODE_ENV', 'development');

    app.enableCors({
      origin: configService.get<string>('CORS_ORIGIN', '*'),
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      credentials: true,
    });

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: false,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );


    await app.listen(port, '0.0.0.0');

    logger.log(`✓ Aplicação rodando em modo: ${nodeEnv}`);
    logger.log(`✓ Servidor escutando na porta: ${port}`);
    logger.log(`✓ URL: http://localhost:${port}`);
    logger.log(`✓ Health check: http://localhost:${port}/api/weather/health`);
    
  } catch (error) {
    logger.error('❌ Erro fatal ao iniciar aplicação:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  const logger = new Logger('UnhandledRejection');
  logger.error('Promessa rejeitada não tratada:', reason);
  logger.error('Promessa:', promise);
});

process.on('uncaughtException', (error) => {
  const logger = new Logger('UncaughtException');
  logger.error('Exceção não capturada:', error);
  process.exit(1);
});

process.on('SIGTERM', () => {
  const logger = new Logger('Signal');
  logger.warn('⚠️ SIGTERM recebido, encerrando aplicação graciosamente...');
  process.exit(0);
});

process.on('SIGINT', () => {
  const logger = new Logger('Signal');
  logger.warn('⚠️ SIGINT recebido, encerrando aplicação graciosamente...');
  process.exit(0);
});

bootstrap();