import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { Wheather, WheatherSchema } from './schemas/wheather.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Wheather.name, schema: WheatherSchema },
    ]),
  ],
  controllers: [WeatherController],
  providers: [WeatherService],
  exports: [WeatherService],
})
export class WeatherModule {}
