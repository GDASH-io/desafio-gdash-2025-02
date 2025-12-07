import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateWeatherLogDto {
  @IsString()
  @IsNotEmpty()
  temperature: string;

  @IsString()
  @IsNotEmpty()
  humidity: string;

  @IsString()
  @IsNotEmpty()
  windSpeed: string;

  @IsString()
  @IsNotEmpty()
  weatherCode: string;

  @IsString()
  @IsOptional()
  condition?: string;

  @IsString()
  @IsNotEmpty()
  rain: string;

  @IsString()
  @IsNotEmpty()
  timestamp: string;
}

