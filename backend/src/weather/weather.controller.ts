import { Controller, Get, Post, Body, Headers, Query, Res, UseGuards } from '@nestjs/common'
import { WeatherService } from './weather.service'
import { Response } from 'express'
import { stringify } from 'csv-stringify'
import ExcelJS from 'exceljs'
import { JwtGuard } from '../auth/jwt.guard'

class WeatherDto {
  location: string
  temperature: number
  humidity: number
  windSpeed: number
  condition: string
  precipitationProbability: number
  timestamp: string
}

@Controller('weather')
export class WeatherController {
  constructor(private weather: WeatherService) {}

  @Post('logs')
  async ingest(@Headers('x-worker-key') key: string, @Body() dto: WeatherDto) {
    if (!key || key !== (process.env.WORKER_SECRET || 'worker')) return { ok: false }
    const data = {
      location: dto.location,
      temperature: dto.temperature,
      humidity: dto.humidity,
      windSpeed: dto.windSpeed,
      condition: dto.condition,
      precipitationProbability: dto.precipitationProbability,
      timestamp: new Date(dto.timestamp),
    }
    await this.weather.create(data as any)
    return { ok: true }
  }

  @Get('logs')
  @UseGuards(JwtGuard)
  list(@Query('limit') limit?: string, @Query('page') page?: string) {
    return this.weather.list(Number(limit || 100), Number(page || 1))
  }

  @Get('export.csv')
  @UseGuards(JwtGuard)
  async exportCsv(@Res() res: Response) {
    const rows = await this.weather.list(1000, 1)
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="weather.csv"')
    const columns = ['timestamp', 'location', 'condition', 'temperature', 'humidity', 'windSpeed', 'precipitationProbability']
    const stringifier = stringify({ header: true, columns })
    rows.forEach(r => {
      stringifier.write([
        r.timestamp?.toISOString?.() || new Date(r.timestamp).toISOString(),
        r.location || '',
        r.condition || '',
        r.temperature ?? '',
        r.humidity ?? '',
        r.windSpeed ?? '',
        r.precipitationProbability ?? '',
      ])
    })
    stringifier.pipe(res)
  }

  @Get('export.xlsx')
  @UseGuards(JwtGuard)
  async exportXlsx(@Res() res: Response) {
    const rows = await this.weather.list(1000, 1)
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Weather')
    ws.addRow(['timestamp', 'location', 'condition', 'temperature', 'humidity', 'windSpeed', 'precipitationProbability'])
    rows.forEach(r => {
      ws.addRow([
        r.timestamp?.toISOString?.() || new Date(r.timestamp).toISOString(),
        r.location || '',
        r.condition || '',
        r.temperature ?? '',
        r.humidity ?? '',
        r.windSpeed ?? '',
        r.precipitationProbability ?? '',
      ])
    })
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', 'attachment; filename="weather.xlsx"')
    await wb.xlsx.write(res)
    res.end()
  }

  @Get('insights')
  @UseGuards(JwtGuard)
  insights() {
    return this.weather.stats()
  }
}

