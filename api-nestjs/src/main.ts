import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:3001',
    ],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalInterceptors(new LoggingInterceptor());

  app.useGlobalFilters(new AllExceptionsFilter());

  const config = new DocumentBuilder()
    .setTitle('GDASH API')
    .setDescription('API para gerenciamento de dados meteorológicos e usuários')
    .setVersion('1.0')
    .addTag('auth', 'Autenticação e autorização')
    .addTag('users', 'Gerenciamento de usuários')
    .addTag('weather', 'Dados meteorológicos')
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
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'GDASH API Documentation',
    customfavIcon: 'https://nestjs.com/img/logo_text.svg',
    customCss: `
      .topbar-wrapper img { content: url('https://nestjs.com/img/logo_text.svg'); width: 120px; height: auto; }
      .swagger-ui .topbar { background-color: #1a202c; }
    `,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
GDASH API - NestJS

API rodando em: http://localhost:${port}
Documentação: http://localhost:${port}/api
Usuário padrão: ${process.env.DEFAULT_USER_EMAIL || 'admin@gdash.com'}

Endpoints:
  POST   /api/auth/login
  GET    /api/users
  POST   /api/users
  GET    /api/weather/logs
  GET    /api/weather/latest
  GET    /api/weather/insights
  GET    /api/weather/export/csv
  GET    /api/weather/export/xlsx
  POST   /api/weather/logs
`);
}

void bootstrap();
