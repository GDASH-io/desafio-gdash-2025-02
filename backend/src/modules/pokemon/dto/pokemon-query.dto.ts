import { IsOptional, IsNumberString } from 'class-validator';

export class PokemonQueryDto {
  @IsOptional()
  @IsNumberString()
  page?: string = '1';

  @IsOptional()
  @IsNumberString()
  page_size?: string = '20';
}
