import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { WeatherService } from './weather.service';
import { CreateWeatherDto } from './dto/create-weather.dto';
import { UpdateWeatherDto } from './dto/update-weather.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WeatherExportService } from 'src/weather-export/weather-export.service';

@ApiTags('weather')
@Controller('weather')
export class WeatherController {
  constructor(
    private readonly weatherService: WeatherService,
    private readonly exportService: WeatherExportService,
  ) {}

  @Post()
  create(@Body() createWeatherDto: CreateWeatherDto) {
    return this.weatherService.create(createWeatherDto);
  }

  @Get()
  findAll() {
    return this.weatherService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.weatherService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateWeatherDto: UpdateWeatherDto) {
    return this.weatherService.update(id, updateWeatherDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.weatherService.remove(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Baixar relatório em CSV' })
  @ApiProduces('text/csv')
  @Get('export/csv')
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
  @ApiOperation({ summary: 'Baixar relatório em Excel (XLSX)' })
  @ApiProduces(
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  @Get('export/xlsx')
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
