import { Controller, Get } from "@nestjs/common";
import { InsightsService } from "./insights.service";


@Controller("api/insights")
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get()
  async getInsight(): Promise<any> {
    return this.insightsService.generateInsight();
  }
}
