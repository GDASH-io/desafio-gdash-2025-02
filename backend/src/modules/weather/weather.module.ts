import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Weather, WeatherSchema } from './schemas/weather.schema';
import { WeatherService } from './weather.service';
import { WeatherController } from './weather.controller';
import { WorkerSecretGuard } from '../../common/guards/worker-secret.guard';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([{ name: Weather.name, schema: WeatherSchema }]),
    HttpModule
  ],
  controllers: [WeatherController],
  providers: [
    WeatherService,
    WorkerSecretGuard,
  ],
  exports: [WeatherService],
})
export class WeatherModule {}
