// DTO Corrigido (create-wheather.dto.ts)
import { IsString, IsNumber, IsInt } from 'class-validator';

export class CreateDataWeatherDto {
  @IsString()
  readonly pais: string;

  @IsString()
  readonly cidade: string;

  @IsNumber()
  readonly temperaturaAtual: number;

  @IsNumber()
  readonly sensacaoTermica: number;

  @IsNumber()
  readonly temperaturaMin: number;

  @IsNumber()
  readonly temperaturaMax: number;

  @IsInt()
  readonly pressao: number;

  @IsInt()
  readonly umidade: number;

  @IsString()
  readonly descricaoClima: string;

  @IsNumber()
  readonly ventoVelocidade: number;

  @IsInt()
  readonly ventoDirecao: number;

  @IsInt()
  readonly nuvens: number;

  @IsString()
  readonly horaAtual: string;
}
