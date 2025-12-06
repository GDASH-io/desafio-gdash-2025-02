import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UsePipes,
} from '@nestjs/common';
import type { Response } from 'express';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Public } from '@/infra/auth/public.decorator';
import { CreateWeatherLogUseCase } from '@/domain/weather/use-cases/create-weather-log';
import { GetWeatherLogsUseCase } from '@/domain/weather/use-cases/get-weather-logs';
import { GenerateWeatherInsightsUseCase } from '@/domain/weather/use-cases/generate-weather-insights';
import { WeatherLogPresenter } from '@/infra/http/presenters/weather-log-presenter';
import { ExportWeatherService } from '@/infra/utils/export-weather.service';
import {
  createWeatherLogBodySchema,
  getWeatherLogsQuerySchema,
} from '@/infra/http/schemas/weather.schema';

import type {
  CreateWeatherLogBodySchema,
  GetWeatherLogsQuerySchema,
} from '@/infra/http/schemas/weather.schema';

@Controller('/weather')
export class WeatherController {
  constructor(
    private createWeatherLog: CreateWeatherLogUseCase,
    private getWeatherLogs: GetWeatherLogsUseCase,
    private generateWeatherInsights: GenerateWeatherInsightsUseCase,
    private exportWeatherService: ExportWeatherService,
  ) {}

  @Post('/logs')
  @Public()
  @UsePipes(new ZodValidationPipe(createWeatherLogBodySchema))
  async create(@Body() body: CreateWeatherLogBodySchema) {
    const result = await this.createWeatherLog.execute(body);

    if (result.isLeft()) {
      throw new Error('Failed to create weather log');
    }

    const { weatherLog } = result.value;

    return {
      weatherLog: WeatherLogPresenter.toHTTP(weatherLog),
    };
  }

  @Get('/logs')
  async list(
    @Query(new ZodValidationPipe(getWeatherLogsQuerySchema))
    query: GetWeatherLogsQuerySchema,
  ) {
    const result = await this.getWeatherLogs.execute({
      filters: query,
    });

    if (result.isLeft()) {
      throw new Error('Failed to fetch weather logs');
    }

    const { weatherLogs } = result.value;

    return {
      weatherLogs: weatherLogs.map((log) => WeatherLogPresenter.toHTTP(log)),
    };
  }

  @Get('/insights')
  async insights() {
    const result = await this.generateWeatherInsights.execute();

    if (result.isLeft()) {
      throw new Error('Failed to generate insights');
    }

    const { insights } = result.value;

    return {
      insights,
    };
  }

  @Get('/export/csv')
  async exportCSV(@Res() res: Response) {
    const result = await this.getWeatherLogs.execute();

    if (result.isLeft()) {
      throw new Error('Failed to fetch weather logs');
    }

    const { weatherLogs } = result.value;
    const csv = await this.exportWeatherService.exportToCSV(weatherLogs);

    res.header('Content-Type', 'text/csv');
    res.header(
      'Content-Disposition',
      'attachment; filename="weather-data.csv"',
    );
    res.send(csv);
  }

  @Get('/export/xlsx')
  async exportXLSX(@Res() res: Response) {
    const result = await this.getWeatherLogs.execute();

    if (result.isLeft()) {
      throw new Error('Failed to fetch weather logs');
    }

    const { weatherLogs } = result.value;
    const buffer = await this.exportWeatherService.exportToXLSX(weatherLogs);

    res.header(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.header(
      'Content-Disposition',
      'attachment; filename="weather-data.xlsx"',
    );
    res.send(buffer);
  }
}
