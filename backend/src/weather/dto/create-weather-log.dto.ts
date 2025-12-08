import { IsNotEmpty, IsNumber, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWeatherLogDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  temperatura: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  temperatura_min?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  temperatura_max?: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  umidade: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  pressao?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  velocidade_vento?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  direcao_vento?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  condicao?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  cidade: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pais?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  timestamp: string;
}

