import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateWeatherLogDto {
  @IsString()
  city: string;

  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsNumber()
  windSpeed: number;

  @IsString()
  condition: string;

  @IsOptional()
  @IsNumber()
  rainProbability?: number;
}
