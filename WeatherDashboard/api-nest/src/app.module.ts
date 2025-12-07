import { Module, OnModuleInit } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { UsersService } from './users/users.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/auth.guard';
import { WeatherModule } from './weather/weather.module';
import { ExportModule } from './export/export.module';
import { ExternalApiModule } from './external-api/external-api.module';
import { AiInsightsModule } from './ai-insights/ai-insights.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/weatherApp'),
    UsersModule,
    AuthModule,
    WeatherModule,
    ExportModule,
    ExternalApiModule,
    AiInsightsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL') || 'admin@example.com';
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD') || '123456';
    const adminNickname = this.configService.get<string>('ADMIN_NICKNAME') || 'admin';

    const existing = await this.usersService.findByEmail(adminEmail);
    if (existing) {
      return;
    }

    await this.usersService.create({
      email: adminEmail,
      password: adminPassword,
      nickname: adminNickname,
    });
  }
}