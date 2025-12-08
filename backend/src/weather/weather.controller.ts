import { Controller, Get, Post, Body, Res } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import type { Response } from 'express';


@Controller('weather')
export class WeatherController {
  constructor(private service: WeatherService) {}

  @Post('logs')
  create(@Body() dto: CreateWeatherLogDto) {
    return this.service.create(dto);
  }

  @Get('logs')
  findAll() {
    return this.service.findAll();
  }

  @Get('export.csv')
  async exportCSV(@Res() res: Response) {
    const file = await this.service.exportCSV();
    return res.download(file);
  }

  @Get('export.xlsx')
  async exportXLSX(@Res() res: Response) {
    const file = await this.service.exportXLSX();
    return res.download(file);
  }

  @Get('insights')
  insights() {
    return this.service.getInsights();
  }
}
