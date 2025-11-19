import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Weather, WeatherSchema } from './schemas/weather.schema';
import { WeatherService } from './weather.service';
import { WeatherController } from './weather.controller';
import { WorkerSecretGuard } from '../../common/guards/worker-secret.guard';

@Module({
  imports: [
    ConfigModule, // WorkerSecretGuard depende de ConfigService
    MongooseModule.forFeature([{ name: Weather.name, schema: WeatherSchema }]),
  ],
  controllers: [WeatherController],
  providers: [
    WeatherService,
    WorkerSecretGuard, // registrar o guard para permitir injeção do ConfigService
  ],
  exports: [WeatherService],
})
export class WeatherModule {}
