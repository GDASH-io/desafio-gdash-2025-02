import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsDateString,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWeatherLogDto {
  @ApiProperty({ description: 'Timestamp of the weather data' })
  @IsNotEmpty()
  @IsDateString()
  timestamp: string;

  @ApiProperty({ description: 'Latitude', example: 23.5505 })
  @IsNotEmpty()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ description: 'Longitude', example: -46.6333 })
  @IsNotEmpty()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiPropertyOptional({ description: 'Timezone' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ description: 'Elevation in meters' })
  @IsOptional()
  @IsNumber()
  elevation?: number;

  @ApiProperty({ description: 'Temperature at 2m (°C)', example: 25.5 })
  @IsNotEmpty()
  @IsNumber()
  temperature_2m: number;

  @ApiProperty({
    description: 'Relative humidity at 2m (%)',
    example: 65,
    minimum: 0,
    maximum: 100,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(100)
  relative_humidity_2m: number;

  @ApiPropertyOptional({ description: 'Apparent temperature (°C)' })
  @IsOptional()
  @IsNumber()
  apparent_temperature?: number;

  @ApiPropertyOptional({ description: 'Precipitation (mm)', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  precipitation?: number;

  @ApiPropertyOptional({ description: 'Rain (mm)', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rain?: number;

  @ApiPropertyOptional({ description: 'Snowfall (mm)', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  snowfall?: number;

  @ApiProperty({ description: 'Weather code (WMO)', example: 0 })
  @IsNotEmpty()
  @IsNumber()
  weather_code: number;

  @ApiPropertyOptional({
    description: 'Cloud cover (%)',
    default: 0,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  cloud_cover?: number;

  @ApiPropertyOptional({ description: 'Pressure at mean sea level (hPa)' })
  @IsOptional()
  @IsNumber()
  pressure_msl?: number;

  @ApiPropertyOptional({ description: 'Surface pressure (hPa)' })
  @IsOptional()
  @IsNumber()
  surface_pressure?: number;

  @ApiPropertyOptional({ description: 'Wind speed at 10m (km/h)', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  wind_speed_10m?: number;

  @ApiPropertyOptional({
    description: 'Wind direction at 10m (degrees)',
    minimum: 0,
    maximum: 360,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(360)
  wind_direction_10m?: number;

  @ApiPropertyOptional({ description: 'Wind gusts at 10m (km/h)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  wind_gusts_10m?: number;

  @ApiPropertyOptional({ description: 'Visibility (km)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  visibility?: number;

  @ApiPropertyOptional({ description: 'UV Index' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  uv_index?: number;

  @ApiPropertyOptional({
    description: 'Is day (0 = night, 1 = day)',
    enum: [0, 1],
  })
  @IsOptional()
  @IsNumber()
  @IsIn([0, 1])
  is_day?: number;

  @ApiPropertyOptional({ description: 'Collection timestamp' })
  @IsOptional()
  @IsDateString()
  collected_at?: string;

  @ApiPropertyOptional({ description: 'Data source' })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({ description: 'API provider' })
  @IsOptional()
  @IsString()
  api_provider?: string;
}


