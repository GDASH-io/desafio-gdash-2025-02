import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiInsightsController } from './ai-insights.controller';
import { AiInsightsService } from './ai-insights.service';
import { GeminiService } from './gemini.service';
import { WeatherModule } from '../weather/weather.module';

@Module({
    imports: [ConfigModule, WeatherModule],
    controllers: [AiInsightsController],
    providers: [AiInsightsService, GeminiService],
})
export class AiInsightsModule {}