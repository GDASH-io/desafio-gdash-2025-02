import { IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class LocationDto {
  @IsNumber()
  lat: number;

  @IsNumber()
  lon: number;
}

class WeatherDetailDto {
  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsNumber()
  wind_speed: number;

  @IsNumber()
  condition_code: number;

  @IsString()
  condition_text: string;

  @IsNumber()
  rain_probability: number;
}

export class CreateWeatherDto {
  @IsString()
  @IsNotEmpty()
  source: string;

  @IsString()
  @IsNotEmpty()
  collected_at: string;

  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @IsObject()
  @ValidateNested()
  @Type(() => WeatherDetailDto)
  weather: WeatherDetailDto;

  @IsOptional()
  @IsString()
  _retries?: string;
}
