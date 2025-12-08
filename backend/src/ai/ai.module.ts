import { Module, OnModuleInit } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AiScheduler } from './ai.scheduler';
import { Insight, InsightSchema } from './schemas/insight.schema';
import { Weather, WeatherSchema } from '../weather/schemas/weather.schema';
import { WeatherModule } from '../weather/weather.module';
import { WeatherService } from '../weather/weather.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Insight.name, schema: InsightSchema },
      { name: Weather.name, schema: WeatherSchema },
    ]),
    ScheduleModule.forRoot(),
    WeatherModule,
  ],
  controllers: [AiController],
  providers: [AiService, AiScheduler],
  exports: [AiService],
})
export class AiModule implements OnModuleInit {
  constructor(
    private readonly aiService: AiService,
    private readonly weatherService: WeatherService,
  ) {}

  onModuleInit() {
    // Connect WeatherService with AiService to enable automatic insights
    this.weatherService.setAiService(this.aiService);
  }
}
