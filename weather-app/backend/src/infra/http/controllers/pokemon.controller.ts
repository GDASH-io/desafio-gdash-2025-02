import { Controller, Get, Param, Query } from '@nestjs/common';
import { PokemonService } from '@/infra/utils/pokemon.service';

@Controller('/pokemon')
export class PokemonController {
  constructor(private pokemonService: PokemonService) {}

  @Get()
  async list(
    @Query('offset') offset: string = '0',
    @Query('limit') limit: string = '20',
  ) {
    const offsetNum = parseInt(offset, 10);
    const limitNum = parseInt(limit, 10);

    return this.pokemonService.getPokemonList(offsetNum, limitNum);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.pokemonService.getPokemonById(id);
  }
}
