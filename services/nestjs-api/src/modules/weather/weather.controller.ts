import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Res,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { WeatherService } from './weather.service';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { WeatherQueryDto } from './dto/weather-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { HttpCacheInterceptor, CacheTTL } from '../../common/interceptors/cache.interceptor';
import * as fs from 'fs';
import * as path from 'path';

@ApiTags('weather')
@Controller('weather/logs')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a weather log (used by Go worker)',
    description: 'Receives weather data from the Go worker service',
  })
  @ApiResponse({
    status: 201,
    description: 'Weather log created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async create(@Body() createWeatherLogDto: CreateWeatherLogDto) {
    return this.weatherService.create(createWeatherLogDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(HttpCacheInterceptor)
  @CacheTTL(60) // Cache for 1 minute
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all weather logs with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Weather logs retrieved successfully',
  })
  async findAll(@Query() query: WeatherQueryDto) {
    return this.weatherService.findAll(query);
  }

  @Get('latest')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(HttpCacheInterceptor)
  @CacheTTL(30) // Cache for 30 seconds (latest data changes frequently)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the latest weather log' })
  @ApiResponse({
    status: 200,
    description: 'Latest weather log retrieved successfully',
  })
  async getLatest() {
    return this.weatherService.getLatest();
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(HttpCacheInterceptor)
  @CacheTTL(300) // Cache for 5 minutes (stats don't change as frequently)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get weather statistics' })
  @ApiResponse({
    status: 200,
    description: 'Weather statistics retrieved successfully',
  })
  async getStats() {
    return this.weatherService.getStats();
  }

  @Get('export.csv')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Export weather data to CSV' })
  @ApiResponse({
    status: 200,
    description: 'CSV file generated successfully',
    content: {
      'text/csv': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async exportCSV(@Query() query: WeatherQueryDto, @Res() res: Response) {
    const filepath = await this.weatherService.exportToCSV(query);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=weather-export-${Date.now()}.csv`,
    );

    const fileStream = fs.createReadStream(filepath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      // Cleanup temp file
      fs.unlinkSync(filepath);
    });
  }

  @Get('export.xlsx')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Export weather data to XLSX' })
  @ApiResponse({
    status: 200,
    description: 'XLSX file generated successfully',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async exportXLSX(@Query() query: WeatherQueryDto, @Res() res: Response) {
    const filepath = await this.weatherService.exportToXLSX(query);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=weather-export-${Date.now()}.xlsx`,
    );

    const fileStream = fs.createReadStream(filepath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      // Cleanup temp file
      fs.unlinkSync(filepath);
    });
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a weather log by ID' })
  @ApiResponse({
    status: 200,
    description: 'Weather log retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Weather log not found' })
  async findOne(@Param('id') id: string) {
    return this.weatherService.findOne(id);
  }
}


