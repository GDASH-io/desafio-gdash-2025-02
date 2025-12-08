import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { WeatherService } from '../services/weather.service';
import { CreateWeatherDto } from '../dto/weather.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Parser } from 'json2csv';
import * as XLSX from 'xlsx';

@ApiTags('weather')
@Controller('api/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('logs')
  @ApiOperation({ summary: 'Criar novo registro meteorológico' })
  @ApiBody({ type: CreateWeatherDto })
  @ApiResponse({
    status: 201,
    description: 'Registro criado com sucesso',
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async create(@Body() createWeatherDto: CreateWeatherDto) {
    return this.weatherService.create(createWeatherDto);
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Listar registros meteorológicos' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Limite de resultados',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número da página',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de registros retornada com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findAll(@Query('limit') limit?: string, @Query('page') page?: string) {
    if (page !== undefined) {
      const pageNum = page ? parseInt(page, 10) : 1;
      const limitNum = limit ? parseInt(limit, 10) : 10;
      return this.weatherService.findAllPaginated(pageNum, limitNum);
    }

    const limitNum = limit ? parseInt(limit, 10) : 100;
    return this.weatherService.findAll(limitNum);
  }

  @Get('latest')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Obter último registro meteorológico' })
  @ApiResponse({
    status: 200,
    description: 'Último registro retornado com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Nenhum registro encontrado' })
  async getLatest() {
    return this.weatherService.getLatest();
  }

  @Get('insights')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Obter insights dos dados meteorológicos' })
  @ApiResponse({
    status: 200,
    description: 'Insights gerados com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async getInsights() {
    return this.weatherService.generateInsights();
  }

  @Get('export/csv')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Exportar dados em formato CSV' })
  @ApiResponse({
    status: 200,
    description: 'Arquivo CSV gerado com sucesso',
    content: {
      'text/csv': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async exportCsv(@Res() res: Response) {
    const data = await this.weatherService.findAll(1000);

    const fields = [
      'location',
      'timestamp',
      'temperature',
      'apparent_temperature',
      'humidity',
      'precipitation',
      'rain',
      'weather_code',
      'wind_speed',
      'wind_direction',
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.header(
      'Content-Disposition',
      `attachment; filename=weather-data-${Date.now()}.csv`,
    );
    return res.send(csv);
  }

  @Get('export/xlsx')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Exportar dados em formato XLSX' })
  @ApiResponse({
    status: 200,
    description: 'Arquivo XLSX gerado com sucesso',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async exportXlsx(@Res() res: Response) {
    const data = await this.weatherService.findAll(1000);

    const worksheet = XLSX.utils.json_to_sheet(
      data.map((item) => ({
        Location: item.location,
        Timestamp: item.timestamp,
        Temperature: item.temperature,
        'Apparent Temperature': item.apparent_temperature,
        Humidity: item.humidity,
        Precipitation: item.precipitation,
        Rain: item.rain,
        'Weather Code': item.weather_code,
        'Wind Speed': item.wind_speed,
        'Wind Direction': item.wind_direction,
      })),
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Weather Data');

    const buffer = XLSX.write(workbook, {
      type: 'buffer',
      bookType: 'xlsx',
    }) as Buffer;

    res.header(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.header(
      'Content-Disposition',
      `attachment; filename=weather-data-${Date.now()}.xlsx`,
    );
    return res.send(buffer);
  }
}
