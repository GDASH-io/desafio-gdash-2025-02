import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { InsightsService } from './insights.service';
import { InsightsController } from './insights.controller';
import { WeatherModule } from '../weather/weather.module';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    WeatherModule,
  ],
  controllers: [InsightsController],
  providers: [InsightsService],
  exports: [InsightsService],
})
export class InsightsModule {}

