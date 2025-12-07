import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { MetricsInterceptor } from './common/interceptors/metrics.interceptor';
import { PinoLoggerService } from './common/logger/pino-logger.service';
import { setMetricsService } from './common/plugins/mongoose-metrics.plugin';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WeatherModule } from './modules/weather/weather.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { InsightsModule } from './modules/insights/insights.module';
import { ExternalApiModule } from './modules/external-api/external-api.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { MetricsService } from './modules/metrics/metrics.service';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),

    // MongoDB
    MongooseModule.forRoot(
      process.env.MONGODB_URI ||
      'mongodb://admin:admin123@localhost:27017/gdash?authSource=admin',
      {
        retryWrites: true,
        w: 'majority',
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
      },
    ),

    // Cache with memory (avoiding Redis native module issues)
    CacheModule.register({
      isGlobal: true,
      ttl: 5 * 60 * 1000, // 5 minutes
      max: 100,
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // Feature modules
    WeatherModule,
    UsersModule,
    AuthModule,
    InsightsModule,
    ExternalApiModule,
    MetricsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    PinoLoggerService,
    // Temporarily disabled for debugging
    // {
    //   provide: APP_GUARD,
    //   useClass: ThrottlerGuard,
    // },
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: MetricsInterceptor,
    // },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private metricsService: MetricsService) { }

  onModuleInit() {
    // Initialize metrics plugin with MetricsService instance (non-blocking)
    try {
      setMetricsService(this.metricsService);
    } catch (error) {
      console.error('Error setting metrics service:', error);
    }
  }
}
