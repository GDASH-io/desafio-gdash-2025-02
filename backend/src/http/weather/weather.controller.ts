import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { WeatherService } from './weather.service';
import { WeatherDTO } from '../dto/weather.dto';
import { WeatherInsightsService } from './service/insights.service';
import { Public } from '../auth/public';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Public()
  @Post('logs')
  async create(@Body() body: WeatherDTO) {
    return this.weatherService.create(body);
  }

  @Get('logs')
  async getLogs(@Query('limit') limit: number) {
    if (!limit) return this.weatherService.findAll();

    if (limit < 1 || limit > 24) {
      return new Error('Invalid hours amount. Must be in range 1 - 24');
    }
    return this.weatherService.findAllLimited(limit);
  }

  @Get('logs/latest')
  async getLatest() {
    return this.weatherService.findLatest();
  }

  @Get('logs/hourly-today')
  async getHourlyToday() {
    return this.weatherService.getTodayHourly();
  }

  @Get('logs/week')
  async getWeek() {
    return this.weatherService.getLast7DaysSummary();
  }

  @Get('logs/month')
  async getMonth() {
    return this.weatherService.getLast4WeeksSummary();
  }

  @Get('logs/export.csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="weather_logs.csv"')
  async exportCSV(@Res() res: Response) {
    const csv = await this.weatherService.exportCSV();
    res.send(csv);
  }

  @Header(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  @Header('Content-Disposition', 'attachment; filename="weather_logs.xlsx"')
  @Get('logs/export.xlsx')
  async exportXLSX(@Res() res: Response) {
    const buffer = await this.weatherService.exportXLSX();
    res.end(buffer);
  }

  @Get('insights/latest')
  async getLatestInsights() {
    const lastRecords = await this.weatherService.findAllLimited(12);

    return WeatherInsightsService.generateInsights(lastRecords);
  }
}
