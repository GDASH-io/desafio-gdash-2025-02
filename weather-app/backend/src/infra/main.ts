import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/infra/app.module';
import { EnvService } from '@/infra/env/env.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  const envService = app.get(EnvService);
  const port = envService.get('PORT');

  await app.listen(port);
}

bootstrap();
