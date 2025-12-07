import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AiInsightsService } from './ai-insights.service';

@ApiTags('AI Insights')
@ApiBearerAuth()
@Controller('ai')
export class AiInsightsController {
    constructor(private readonly aiInsightsService: AiInsightsService) {}

    @Get('weather')
    @ApiOperation({ summary: 'Generate AI weather insights using Gemini' })
    async getWeatherInsights() {
        return this.aiInsightsService.generateWeatherInsights();
    }

    @Get('weather/:id')
    @ApiOperation({ summary: 'Generate AI weather insights for a specific record using Gemini' })
    async getWeatherInsightsById(@Param('id') id: string) {
        return this.aiInsightsService.generateWeatherInsights({ id });
    }

    @Get('weather/location/:location')
    @ApiOperation({ summary: 'Generate AI weather insights for a specific location using Gemini' })
    async getWeatherInsightsByLocation(@Param('location') location: string) {
        return this.aiInsightsService.generateWeatherInsights({ location });
    }
}
