import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);

  // app.enableCors({
  //   origin: 'http://frontend:5173',
  //   credentials: true,
  // });

  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  console.log('---------');
  console.log(`PORT ${process.env.PORT ?? 3000}`);
  console.log('---------');
}
void bootstrap();
