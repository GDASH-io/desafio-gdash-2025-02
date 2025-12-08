import { IsOptional, IsString, IsNumber } from 'class-validator';

export class GetWeatherDto {
  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsNumber()
  startTimestamp?: number;

  @IsOptional()
  @IsNumber()
  endTimestamp?: number;
}
