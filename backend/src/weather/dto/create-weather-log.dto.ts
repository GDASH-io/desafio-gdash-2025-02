import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateWeatherLogDto {
  @IsOptional()
  @IsString()
  nodeId?: string;

  @IsNotEmpty()
  @IsNumber()
  temperature!: number;

  @IsNotEmpty()
  @IsNumber()
  humidity!: number;

  @IsNotEmpty()
  @IsNumber()
  wind_speed!: number;

  @IsNotEmpty()
  @IsString()
  timestamp!: string;
}
