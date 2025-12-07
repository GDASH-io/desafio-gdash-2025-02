import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateWeatherDto {
  @ApiProperty({ example: 'Curitiba', description: 'Nome da cidade' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 1764980125, description: 'Timestamp UNIX da coleta' })
  @IsNumber()
  timestamp: number;

  @ApiProperty({ example: 22.5, description: 'Temperatura atual em Celsius' })
  @IsNumber()
  temp: number;

  @ApiProperty({ example: 23.1, description: 'Sensação térmica em Celsius' })
  @IsNumber()
  feels_like: number;

  @ApiProperty({ example: 60, description: 'Umidade relativa do ar em %' })
  @IsNumber()
  humidity: number;

  @ApiProperty({ example: 1013, description: 'Pressão atmosférica em hPa' })
  @IsNumber()
  pressure: number;

  @ApiProperty({ example: 3.6, description: 'Velocidade do vento em m/s' })
  @IsNumber()
  wind_speed: number;

  @ApiProperty({
    example: 0,
    description: 'Índice UV (pode ser 0)',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  uv_index: number;

  @ApiProperty({
    example: 'algumas nuvens',
    description: 'Descrição textual da condição climática',
  })
  @IsString()
  condition: string;

  @ApiProperty({
    example: '04n',
    description: 'Código do ícone da OpenWeather (ex: 04n, 01d)',
  })
  @IsString()
  icon: string;
}
