import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { WeatherService } from './weather.service';
import { CreateWeatherDto } from './dto/create-weather.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import {
  createCsvStream,
  createXlsxBuffer,
} from '../../shared/utils/csv-xlsx';
import { WorkerSecretGuard } from '../../common/guards/worker-secret.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('api/weather')
@ApiBearerAuth()
export class WeatherController {
  constructor(private readonly svc: WeatherService) {}

  @Post('logs')
  @UseGuards(WorkerSecretGuard)
  async create(@Body() dto: CreateWeatherDto) {
    return this.svc.create(dto);
  }

  @Post('insights')
  @UseGuards(JwtAuthGuard)
  async generateInsights() {
    return this.svc.generateOnDemandInsight();
  }

  @Get('insights')
  @UseGuards(JwtAuthGuard)
  async getStoredInsights(@Query('limit') limit = '10') {
    const l = Math.min(100, Math.max(1, parseInt(limit, 10)));
    return this.svc.findAll({ insights: { $exists: true, $ne: null } }, { limit: l });
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  async list(@Query('page') page = '1', @Query('limit') limit = '100') {
    const p = Math.max(1, parseInt(page, 10));
    const l = Math.min(1000, Math.max(1, parseInt(limit, 10)));
    const skip = (p - 1) * l;
    const data = await this.svc.findAll({}, { skip, limit: l });
    const total = await this.svc.count({});
    return { data, meta: { total, page: p, limit: l } };
  }

  @Get('export.csv')
  @UseGuards(JwtAuthGuard)
  async exportCsv(@Res() res: Response) {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="weather_export.csv"`,
    );
    const cursor = await this.svc.findForExport({});
    const csvStream = createCsvStream(cursor);
    csvStream.pipe(res);
  }

  @Get('export.xlsx')
  @UseGuards(JwtAuthGuard)
  async exportXlsx(@Res() res: Response) {
    const cursor = await this.svc.findForExport({});
    const buffer = await createXlsxBuffer(cursor);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="weather_export.xlsx"`,
    );
    res.send(buffer);
  }
}