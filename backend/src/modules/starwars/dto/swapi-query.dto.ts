import { IsNumberString, IsOptional } from 'class-validator';

export class SwapiQueryDto {
  @IsOptional()
  @IsNumberString()
  page?: string = '1';
}
