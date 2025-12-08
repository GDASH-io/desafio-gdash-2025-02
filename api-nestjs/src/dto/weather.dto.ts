import { IsNumber, IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWeatherDto {
  @ApiProperty({
    description: 'Nome da localização',
    example: 'São Paulo, BR',
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({
    description: 'Latitude da localização',
    example: -23.5505,
  })
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Longitude da localização',
    example: -46.6333,
  })
  @IsNumber()
  longitude: number;

  @ApiProperty({
    description: 'Data e hora do registro',
    example: '2025-12-07T12:00:00Z',
  })
  @IsString()
  @IsNotEmpty()
  timestamp: string;

  @ApiProperty({
    description: 'Temperatura em graus Celsius',
    example: 25.5,
  })
  @IsNumber()
  temperature: number;

  @ApiPropertyOptional({
    description: 'Temperatura aparente em graus Celsius',
    example: 27.3,
  })
  @IsNumber()
  @IsOptional()
  apparent_temperature?: number;

  @ApiProperty({
    description: 'Umidade relativa do ar em porcentagem',
    example: 65,
  })
  @IsNumber()
  humidity: number;

  @ApiPropertyOptional({
    description: 'Precipitação em mm',
    example: 2.5,
  })
  @IsNumber()
  @IsOptional()
  precipitation?: number;

  @ApiPropertyOptional({
    description: 'Chuva em mm',
    example: 1.2,
  })
  @IsNumber()
  @IsOptional()
  rain?: number;

  @ApiPropertyOptional({
    description: 'Código do clima',
    example: 61,
  })
  @IsNumber()
  @IsOptional()
  weather_code?: number;

  @ApiProperty({
    description: 'Velocidade do vento em km/h',
    example: 15.3,
  })
  @IsNumber()
  wind_speed: number;

  @ApiPropertyOptional({
    description: 'Direção do vento em graus',
    example: 180,
  })
  @IsNumber()
  @IsOptional()
  wind_direction?: number;
}

export class PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Número da página',
    example: 1,
    default: 1,
  })
  @IsNumber()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({
    description: 'Quantidade de itens por página',
    example: 10,
    default: 10,
  })
  @IsNumber()
  @IsOptional()
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
