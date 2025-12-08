import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AiService } from './ai.service';

@Injectable()
export class AiScheduler {
  private readonly logger = new Logger(AiScheduler.name);

  constructor(private readonly aiService: AiService) {}

  // Executa a cada 6 horas
  @Cron(CronExpression.EVERY_6_HOURS)
  async generateScheduledInsights() {
    this.logger.log('Running scheduled AI insight generation...');
    try {
      // Gerar insights das últimas 24 horas
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const filter = {
        collected_at: { $gte: oneDayAgo },
      };

      await this.aiService.generateInsight('scheduled', filter);
      this.logger.log('Scheduled AI insight generated successfully');
    } catch (error) {
      this.logger.error(`Failed to generate scheduled insight: ${error.message}`);
    }
  }

  // Executa diariamente à meia-noite
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async generateDailyReport() {
    this.logger.log('Generating daily weather report...');
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const filter = {
        collected_at: {
          $gte: yesterday,
          $lt: today,
        },
      };

      await this.aiService.generateInsight('scheduled', filter);
      this.logger.log('Daily weather report generated successfully');
    } catch (error) {
      this.logger.error(`Failed to generate daily report: ${error.message}`);
    }
  }
}
