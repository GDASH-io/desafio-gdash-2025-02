import { Controller, Get, Post, Query, Param, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('api/ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('insights/generate')
  async generateInsight(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filter: any = {};
    if (startDate || endDate) {
      filter.collected_at = {};
      if (startDate) filter.collected_at.$gte = new Date(startDate);
      if (endDate) filter.collected_at.$lte = new Date(endDate);
    }

    const insight = await this.aiService.generateInsight('on-demand', filter);
    return insight;
  }

  @Get('insights')
  async getInsights(@Query('limit') limit = '10') {
    const l = parseInt(limit as string, 10) || 10;
    return this.aiService.getRecentInsights(l);
  }

  @Get('insights/:id')
  async getInsightById(@Param('id') id: string) {
    return this.aiService.getInsightById(id);
  }
}
