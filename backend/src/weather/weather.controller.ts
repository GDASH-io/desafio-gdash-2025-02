import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { WeatherService } from './weather.service';
import { CreateWeatherDto } from './dto/create-weather.dto';

@Controller('api/weather')
export class WeatherController {
  constructor(private readonly svc: WeatherService) {}

  @Post('logs')
  async create(@Body() dto: CreateWeatherDto) {
    const id = await this.svc.create(dto);
    return { id };
  }

  @Get('logs')
  async findAll(@Query('page') page = '1', @Query('size') size = '50') {
    const p = parseInt(page as string, 10) || 1;
    const s = parseInt(size as string, 10) || 50;
    return this.svc.findAll(p, s);
  }

  @Get('export.csv')
  async exportCsv(@Res() res: Response) {
    const csv = await this.svc.exportCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.send(csv);
  }

  @Get('export.xlsx')
  async exportXlsx(@Res() res: Response) {
    const buf = await this.svc.exportXlsx();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="weather_logs.xlsx"');
    res.send(buf);
  }

  @Get('insights')
  async insights(@Query('start') start?: string, @Query('end') end?: string) {
    return this.svc.insights(start, end);
  }
}
