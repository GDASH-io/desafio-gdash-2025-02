import { Controller, Post, Body, Get, Res } from '@nestjs/common';
import { WeatherService } from './weather.service';
import type { Response } from 'express';

@Controller('api/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('logs')
  async receiveWeatherLog(@Body() data: any) {
    const created = await this.weatherService.create(data);
    return { status: 'ok', received: true, id: created._id ?? null };
  }

  @Get('logs')
  async listLogs(): Promise<any[]> {
    return this.weatherService.findAll();
  }

    @Get('export/csv')
    async exportCsv(@Res() res: Response) {
    const csvFile = await this.weatherService.exportToCsv();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="weather_logs.csv"',
    );

    return res.send(csvFile);
  }
  @Get('export/xlsx')
  async exportToXlsx(@Res() res: Response) {
  const xlsxFile = await this.weatherService.exportToXlsx();

   res.setHeader(
    'Content-Disposition',
    'attachment; filename="weather_logs.xlsx"',
  );
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );

  res.send(xlsxFile);
}

}

