import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { WeatherService } from './weather.service';
import { WeatherLog } from './schemas/weather-log.schema';
import { GetWeatherDto } from './get-weather.dto';

@Controller('api/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}
  @Post('logs')
  async createLog(@Body() weatherData: WeatherLog) {
    return this.weatherService.create(weatherData);
  }
  @Get('logs')
  async getWeatherLogs(@Query() filter: GetWeatherDto) {
    return this.weatherService.getWeather(filter);
  }
  @Get('export.csv')
  async exportCsv(@Res({ passthrough: true }) res: Response) {
    const csv = await this.weatherService.exportCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="weather_logs.csv"',
    );
    res.end(csv);
  }

  @Get('export.xlsx')
  async exportXlsx(@Res({ passthrough: true }) res: Response) {
    const buffer = await this.weatherService.exportXlsx();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="weather_logs.xlsx"',
    );
    res.end(buffer);
  }
  @Get('insights')
  async getInsights(
    @Query() filter: GetWeatherDto,
  ): Promise<Record<string, any>> {
    return (await this.weatherService.generateInsights(filter.city)) as Record<
      string,
      any
    >;
  }

  @Post('insights')
  async generateInsights(
    @Query() filter: GetWeatherDto,
  ): Promise<Record<string, unknown>> {
    // Pode acionar cálculos mais pesados ou IA aqui
    const result = await this.weatherService.generateInsights(filter.city);
    if (typeof result === 'string') {
      return { message: result };
    }
    return result;
  }
}
