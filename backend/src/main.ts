import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.use(compression());
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = app.get(ConfigService);

  const configDOC = new DocumentBuilder()
  .setTitle('GDash Weather API')
  .setDescription('API de dados climáticos com IA e ingestão via RabbitMQ')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
  const document = SwaggerModule.createDocument(app, configDOC);
  SwaggerModule.setup('api/docs', app, document);

  const port = config.get<number>('NEST_PORT') || 3000;
  await app.listen(port);
  console.log(`API running on port ${port}`);
}
bootstrap();
