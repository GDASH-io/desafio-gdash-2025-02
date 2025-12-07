import {
  Controller,
  Get,
  Res,
  UseGuards,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WeatherExportService } from './weather-export.service';
import { WeatherService } from '../weather/weather.service';

@ApiTags('Export')
@Controller('weather/export')
export class WeatherExportController {
  constructor(
    private readonly weatherService: WeatherService,
    private readonly exportService: WeatherExportService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('csv')
  @ApiOperation({ summary: 'Baixar relatório em CSV' })
  @ApiProduces('text/csv')
  async exportCsv(@Res({ passthrough: true }) res: Response) {
    const data = await this.weatherService.findAll();

    const csvStream = this.exportService.generateCsv(data);

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="relatorio_clima.csv"',
    });

    return new StreamableFile(csvStream);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('xlsx')
  @ApiOperation({ summary: 'Baixar relatório em Excel (XLSX)' })
  @ApiProduces(
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async exportExcel(@Res({ passthrough: true }) res: Response) {
    const data = await this.weatherService.findAll();
    const buffer = await this.exportService.generateExcel(data);

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="relatorio_clima.xlsx"',
      'Content-Length': buffer.byteLength.toString(),
    });

    return new StreamableFile(Buffer.from(buffer));
  }
}
