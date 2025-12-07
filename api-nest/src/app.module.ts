import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module';
import { WeatherModule } from './weather/weather.module';
import { AuthModule } from './auth/auth.module';
import { InsightsModule } from './insights/insights.module';
import { WeatherExportModule } from './weather-export/weather-export.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost:27017/clima',
    ),
    UsersModule,
    WeatherModule,
    AuthModule,
    InsightsModule,
    WeatherExportModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
