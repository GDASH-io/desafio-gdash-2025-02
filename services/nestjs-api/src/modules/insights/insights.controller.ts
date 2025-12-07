import { Controller, Get, Post, UseGuards, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { InsightsService } from './insights.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('insights')
@Controller('insights')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Get weather insights',
    description: 'Results are cached for 30 minutes. Use force_refresh=true to bypass cache.',
  })
  @ApiQuery({
    name: 'force_refresh',
    required: false,
    type: Boolean,
    description: 'Force refresh, bypassing cache',
  })
  @ApiResponse({
    status: 200,
    description: 'Insights retrieved successfully',
  })
  async getInsights(@Query('force_refresh') forceRefresh?: string, @Req() request?: Request) {
    const force = forceRefresh === 'true' || forceRefresh === '1';
    const traceId = (request as any)?.traceId || null;
    return this.insightsService.generateInsights(force, traceId);
  }

  @Post('generate')
  @ApiOperation({ 
    summary: 'Generate new insights',
    description: 'Results are cached for 30 minutes. Use force_refresh=true to bypass cache.',
  })
  @ApiQuery({
    name: 'force_refresh',
    required: false,
    type: Boolean,
    description: 'Force refresh, bypassing cache',
  })
  @ApiResponse({
    status: 200,
    description: 'Insights generated successfully',
  })
  async generateInsights(@Query('force_refresh') forceRefresh?: string, @Req() request?: Request) {
    const force = forceRefresh === 'true' || forceRefresh === '1';
    const traceId = (request as any)?.traceId || null;
    return this.insightsService.generateInsights(force, traceId);
  }
}


