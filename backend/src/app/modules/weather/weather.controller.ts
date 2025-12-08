import { Body, Controller, Get, Post } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { Public } from '../auth/public.decorator';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Public()
  @Post('logs')
  createLog(
    @Body()
    weatherLogDto: {
      city?: string;
      country?: string;
      temperature?: number;
      humidity?: number;
      windSpeed?: number;
      skyCondition?: string;
      rainProbability?: string;
      timestamp?: number;
      insight?: string;
    },
  ) {
    return this.weatherService.createLog(weatherLogDto);
  }

  @Get()
  listWeatherLogs() {
    return this.weatherService.listWeatherLogs();
  }
}
