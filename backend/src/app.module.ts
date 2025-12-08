import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherModule } from './weather/weather.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ExternalApiModule } from './external-api/external-api.module';
import { UsersService } from './users/users.service';
import * as bcrypt from 'bcrypt';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://admin:admin@mongodb:27017/gdash?authSource=admin'),
    WeatherModule,
    UsersModule,
    AuthModule,
    ExternalApiModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private usersService: UsersService) {}

  async onModuleInit() {
    // Criar usuário padrão se não existir
    const defaultEmail = process.env.DEFAULT_USER_EMAIL || 'admin@example.com';
    const defaultPassword = process.env.DEFAULT_USER_PASSWORD || '123456';

    try {
      const existingUser = await this.usersService.findByEmail(defaultEmail);
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        await this.usersService.create({
          email: defaultEmail,
          password: defaultPassword,
          name: 'Administrador',
        });
        console.log(`Usuário padrão criado: ${defaultEmail} / ${defaultPassword}`);
      }
    } catch (error: any) {
      console.log('Usuário padrão já existe ou erro ao criar:', error?.message || error);
    }
  }
}
