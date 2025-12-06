import { IsString, IsNumber, IsISO8601, IsOptional, IsObject } from 'class-validator';

export class CreateWeatherDto {
  @IsString() location: string;
  @IsNumber() lat: number;
  @IsNumber() lon: number;
  @IsISO8601() timestamp: string;
  @IsNumber() temperature_c: number;
  @IsNumber() humidity_pct: number;
  @IsNumber() wind_speed_m_s: number;
  @IsOptional() @IsString() condition?: string;
  @IsOptional() @IsNumber() precip_probability_pct?: number;
  @IsOptional() @IsObject() insights?: any;
}
