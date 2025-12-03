import { Module } from '@nestjs/common';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherLog, WeatherLogSchema } from "../weather/weather.schema";


@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'WeatherLog', schema: WeatherLogSchema }

    ]),
  ],
  controllers: [InsightsController],
  providers: [InsightsService],
})
export class InsightsModule {}
