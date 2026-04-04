import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly service: WeatherService) {}

  @Post('logs')
  create(@Body() createWeatherLogDto: CreateWeatherLogDto) {
    return this.service.create(createWeatherLogDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('logs')
  findAll(@Query('search') search?: string) {
    return this.service.findAll(search);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('export/csv')
  async exportCsv(@Res() res: Response) {
    const csv = await this.service.generateCsv();

    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', 'attachment; filename=clima_gdash.csv');
    res.send(csv);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('export/xlsx')
  async exportXlsx(@Res() res: Response) {
    const buffer = await this.service.generateXlsx();

    res.set(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.set('Content-Disposition', 'attachment; filename=clima_gdash.xlsx');
    res.send(buffer);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('insights')
  getInsights(@Query('search') search?: string) {
    return this.service.generateInsights(search);
  }
}
