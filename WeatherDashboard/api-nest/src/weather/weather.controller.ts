import { Controller, Get, Post, Body, Param, Query, Res } from '@nestjs/common';
import { WeatherService, PaginatedWeather } from './weather.service';
import express from 'express';
import { CreateWeatherDto } from './dto/createWeather.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiQuery } from '@nestjs/swagger';

@ApiTags('Weather')
@ApiBearerAuth()
@Controller('weather')
export class WeatherController {
    constructor(
        private readonly weatherService: WeatherService,
    ) {}

    @Post()
    @ApiOperation({ summary: 'Create a new weather entry' })
    @ApiBody({ type: CreateWeatherDto })
    async create(@Body() data: CreateWeatherDto) {
        return this.weatherService.create(data);
    }

    @Get()
    @ApiOperation({ summary: 'Retrieve all weather entries (With Filters)' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number for pagination' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items per page' })
    @ApiQuery({ name: 'location', required: false, type: String, description: 'Filter by location' })
    @ApiQuery({ name: 'dateFrom', required: false, type: String, description: 'Start date' })
    @ApiQuery({ name: 'dateTo', required: false, type: String, description: 'End date' })
    @ApiQuery({ name: 'minTemp', required: false, type: Number, description: 'Minimum temperature' })
    @ApiQuery({ name: 'maxTemp', required: false, type: Number, description: 'Maximum temperature' })
    async findAll(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('location') location?: string,
        @Query('dateFrom') dateFrom?: string,
        @Query('dateTo') dateTo?: string,
        @Query('minTemp') minTemp?: number,
        @Query('maxTemp') maxTemp?: number,
    ): Promise<PaginatedWeather> {
        return this.weatherService.findAll(
            page,
            limit,
            {
                location,
                dateFrom,
                dateTo,
                minTemp,
                maxTemp
            }
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Retrieve a weather entry by ID' })
    @ApiQuery({ name: 'id', required: true, description: 'ID of the weather entry' })
    async findOne(@Param('id') id: string) {
        return this.weatherService.findOne(id);
    }

    @Get('export/csv')
    @ApiOperation({ summary: 'Export weather data as CSV' })
    async exportCsv(@Res() res: express.Response): Promise<void> {
        const csv = await this.weatherService.exportToCsv();
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="weather.csv"');
        res.send(csv);
    }

    @Get('export/xlsx')
    @ApiOperation({ summary: 'Export weather data as XLSX' })
    async exportXlsx(@Res() res: express.Response): Promise<void> {
        const buffer = await this.weatherService.exportToXlsx();
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="weather.xlsx"');
        res.send(buffer);
    }
}
