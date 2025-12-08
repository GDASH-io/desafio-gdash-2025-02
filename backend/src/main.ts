import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { UsersService } from './users/users.service';

async function bootstrap() {
  dotenv.config();
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for frontend
  app.enableCors({
    origin: ['http://localhost:8080', 'http://localhost:5173'],
    credentials: true,
  });
  
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Ensure default admin user exists
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPass = process.env.ADMIN_PASSWORD || '123456';
  try {
    const usersSvc = app.get(UsersService, { strict: false });
    if (usersSvc && typeof usersSvc.ensureAdmin === 'function') {
      await usersSvc.ensureAdmin(adminEmail, adminPass, 'Administrator');
      console.log('Ensured admin user exists');
    }
  } catch (e) {
    console.warn('Could not ensure admin user:', e?.message || e);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Backend listening on http://0.0.0.0:${port}`);
}

bootstrap();
