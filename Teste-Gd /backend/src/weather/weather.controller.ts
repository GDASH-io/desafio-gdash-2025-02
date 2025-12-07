import { Controller, Get, Post, Body, Res, Param } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import type { Response } from 'express';

@Controller('api/weather')
export class WeatherController {
    constructor(private readonly weatherService: WeatherService) { }

    @Post('logs')
    async create(@Body() createWeatherLogDto: CreateWeatherLogDto) {
        return this.weatherService.create(createWeatherLogDto);
    }

    @Get('logs')
    async findAll() {
        return this.weatherService.findAll();
    }

    @Get('export.csv')
    async exportCsv(@Res() res: Response) {
        const csv = await this.weatherService.getCsv();
        const timestamp = new Date().toISOString().split('T')[0];
        res.header('Content-Type', 'text/csv');
        res.attachment(`dados_climaticos_${timestamp}.csv`);
        return res.send(csv);
    }

    @Get('export.xlsx')
    async exportXlsx(@Res() res: Response) {
        const buffer = await this.weatherService.getXlsx();
        const timestamp = new Date().toISOString().split('T')[0];
        res.header(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        );
        res.attachment(`dados_climaticos_${timestamp}.xlsx`);
        return res.send(buffer);
    }

    @Get('insights')
    async getInsights() {
        return this.weatherService.getInsights();
    }

    @Get('current/:city')
    async getCurrentWeather(@Param('city') city: string) {
        return this.weatherService.getCurrentWeather(city);
    }
}
