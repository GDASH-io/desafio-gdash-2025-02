import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class CreateWeatherLogDto {
  @IsString()
  @IsNotEmpty()
  location: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsNumber()
  windSpeed: number;

  @IsString()
  @IsNotEmpty()
  weatherCondition: string;

  @IsNumber()
  @IsOptional()
  rainProbability?: number;

  @IsDateString()
  timestamp: string;
}
