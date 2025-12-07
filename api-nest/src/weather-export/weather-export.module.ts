import { Module } from '@nestjs/common';
import { WeatherExportService } from './weather-export.service';
import { WeatherExportController } from './weather-export.controller';
import { WeatherModule } from 'src/weather/weather.module';

@Module({
  imports: [WeatherModule],
  controllers: [WeatherExportController],
  providers: [WeatherExportService],
})
export class WeatherExportModule {}
