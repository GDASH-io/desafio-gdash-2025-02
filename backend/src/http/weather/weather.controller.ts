import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { WeatherService } from './weather.service';
import { WeatherDTO } from '../dto/weather.dto';
import { WeatherInsightsService } from './service/insights.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('logs')
  async create(@Body() body: WeatherDTO) {
    return this.weatherService.create(body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs')
  async getLogs(@Query('limit') limit: number) {
    if (!limit) return this.weatherService.findAll();

    if (limit < 1 || limit > 24) {
      return new Error('Invalid hours amount. Must be in range 1 - 24');
    }
    return this.weatherService.findAllLimited(limit);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs/latest')
  async getLatest() {
    return this.weatherService.findLatest();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs/week')
  async getWeek() {
    return this.weatherService.getLast7DaysSummary();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs/month')
  async getMonth() {
    return this.weatherService.getLast4WeeksSummary();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs/export.csv')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="weather_logs.csv"')
  async exportCSV(@Res() res: Response) {
    const csv = await this.weatherService.exportCSV();
    res.send(csv);
  }

  @UseGuards(AuthGuard('jwt'))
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

  @UseGuards(AuthGuard('jwt'))
  @Get('insights/latest')
  async getLatestInsights() {
    const lastRecords = await this.weatherService.findAllLimited(12);

    return WeatherInsightsService.generateInsights(lastRecords);
  }
}
