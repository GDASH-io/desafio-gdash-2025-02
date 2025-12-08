import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WeatherService } from './weather.service';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { QueryWeatherLogsDto } from './dto/query-weather-logs.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import * as fs from 'fs';

@ApiTags('weather')
@Controller('api/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('logs')
  @ApiOperation({ summary: 'Criar novo registro de clima (usado pelo worker)' })
  async create(@Body() createWeatherLogDto: CreateWeatherLogDto) {
    return this.weatherService.create(createWeatherLogDto);
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar registros de clima com paginação' })
  async findAll(@Query() query: QueryWeatherLogsDto) {
    return this.weatherService.findAll(query);
  }

  @Get('latest')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter último registro de clima' })
  async getLatest() {
    return this.weatherService.getLatest();
  }

  @Get('export.csv')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Exportar dados em CSV' })
  async exportCSV(@Res() res: Response) {
    const filePath = await this.weatherService.exportToCSV();
    res.download(filePath, 'weather_logs.csv', () => {
      fs.unlinkSync(filePath);
    });
  }

  @Get('export.xlsx')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Exportar dados em XLSX' })
  async exportXLSX(@Res() res: Response) {
    const filePath = await this.weatherService.exportToXLSX();
    res.download(filePath, 'weather_logs.xlsx', () => {
      fs.unlinkSync(filePath);
    });
  }

  @Get('insights')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter insights de IA baseados nos dados climáticos' })
  async getInsights() {
    return this.weatherService.getInsights();
  }
}

