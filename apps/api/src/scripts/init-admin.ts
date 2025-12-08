import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';

async function bootstrap() {
  console.log('🔍 Verificando se admin existe...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Verify if admin exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@weather-io.com';
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';

    const existingAdmin = await usersService.findByEmail(adminEmail);

    if (existingAdmin) {
      console.log('✅ Admin já existe. Nenhuma ação necessária.');
    } else {
      // Create admin
      const adminData = {
        username: adminUsername,
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || 'Admin@123456',
        firstName: 'Admin',
        lastName: 'System',
        provider: 'local',
        isActive: true,
      };

      await usersService.create(adminData);
      console.log('🎉 Admin criado com sucesso!');
      console.log(`📧 Email: ${adminData.email}`);
      console.log(`👤 Username: ${adminData.username}`);
      console.log(
        `🔑 Password: ${process.env.ADMIN_PASSWORD ? '********' : adminData.password}`,
      );
      console.log(
        '\n⚠️  IMPORTANTE: Altere a senha do admin após o primeiro login!',
      );
    }
  } catch (error) {
    // Se o erro for duplicate key, é porque o admin já existe
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (
      errorMessage.includes('E11000') ||
      errorMessage.includes('duplicate key')
    ) {
      console.log(
        '✅ Admin já existe (detectado via duplicate key). Nenhuma ação necessária.',
      );
    } else {
      console.error('❌ Erro ao inicializar admin:', errorMessage);
      process.exit(1);
    }
  } finally {
    await app.close();
  }
}

bootstrap();
