import { Type } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsObject,
  IsArray,
  ValidateNested,
} from 'class-validator';

export class CurrentDto {
  @IsString()
  time: string;

  @IsNumber()
  temperature_2m: number;

  @IsNumber()
  relative_humidity_2m: number;

  @IsNumber()
  apparent_temperature: number;

  @IsNumber()
  wind_speed_10m: number;

  @IsNumber()
  rain: number;
}

export class HourlyDto {
  @IsArray()
  @IsString({ each: true })
  date: string[];

  @IsArray()
  @IsNumber({}, { each: true })
  temperature_2m: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  relative_humidity_2m: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  apparent_temperature: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  rain: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  precipitation_probability: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  dew_point_2m: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  surface_pressure: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  wind_speed_10m: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  wind_speed_80m: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  cloud_cover_high: number[];
}

export class DailyDto {
  @IsArray()
  @IsString({ each: true })
  date: string[];

  @IsArray()
  @IsNumber({}, { each: true })
  temperature_2m_max: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  temperature_2m_min: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  apparent_temperature_min: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  apparent_temperature_max: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  wind_speed_10m_max: number[];
}

export class WeatherDto {
  @IsString()
  timestamp: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsObject()
  @ValidateNested()
  @Type(() => CurrentDto)
  current: CurrentDto;

  @IsObject()
  @ValidateNested()
  @Type(() => HourlyDto)
  hourly: HourlyDto;

  @IsObject()
  @ValidateNested()
  @Type(() => DailyDto)
  daily: DailyDto;
}