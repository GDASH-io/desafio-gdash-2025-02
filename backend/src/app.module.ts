import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthModule } from './http/health/health.module';
import { DatabaseModule } from './database/database.module';
import { WeatherModule } from './http/weather/weather.module';
import { AuthModule } from './http/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),

    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const user = config.get<string>('MONGO_USER');
        const pass = config.get<string>('MONGO_PASS');
        const host = config.get<string>('MONGO_HOST');
        const port = config.get<number>('MONGO_PORT');
        const db = config.get<string>('MONGO_DB');

        const credentials = user && pass ? `${user}:${pass}@` : '';

        const uri = `mongodb://${credentials}${host}:${port}/${db}?authSource=admin`;

        console.log(uri);
        return {
          uri,
        };
      },
    }),
    DatabaseModule,
    HealthModule,
    WeatherModule,
    AuthModule,
  ],
})
export class AppModule {}
