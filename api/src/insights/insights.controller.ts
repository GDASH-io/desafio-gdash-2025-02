import { Controller, Get, HttpStatus, UseGuards } from '@nestjs/common';
import { InsightsService } from './insights.service';
import { ResponseDto } from 'src/common/DTO/response.dto';
import { JwtAuthGuard } from 'src/auth/auth.guard';

@Controller('/v1/insights')
export class InsightsController {
  constructor(private readonly insightService: InsightsService) {}
  @Get()
  @UseGuards(JwtAuthGuard)
  async getInsight(): Promise<ResponseDto<string>> {
    const insights = await this.insightService.getResumeData();

    return {
      statusCode: HttpStatus.OK,
      message: 'Insight gerado com sucesso!',
      data: insights,
    };
  }
}
