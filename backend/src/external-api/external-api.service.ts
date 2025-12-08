import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ExternalApiService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';

  async getPokemons(page: number = 1, limit: number = 20) {
    try {
      const offset = (page - 1) * limit;
      const response = await axios.get(`${this.baseUrl}/pokemon`, {
        params: { offset, limit },
      });

      const results = await Promise.all(
        response.data.results.map(async (pokemon: any) => {
          const detailResponse = await axios.get(pokemon.url);
          return {
            id: detailResponse.data.id,
            name: detailResponse.data.name,
            image: detailResponse.data.sprites.front_default,
            types: detailResponse.data.types.map((t: any) => t.type.name),
          };
        }),
      );

      return {
        data: results,
        total: response.data.count,
        page,
        limit,
        totalPages: Math.ceil(response.data.count / limit),
      };
    } catch (error) {
      throw new HttpException(
        'Erro ao buscar Pokémons',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getPokemon(id: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/pokemon/${id}`);
      return {
        id: response.data.id,
        name: response.data.name,
        image: response.data.sprites.front_default,
        types: response.data.types.map((t: any) => t.type.name),
        height: response.data.height,
        weight: response.data.weight,
        abilities: response.data.abilities.map((a: any) => a.ability.name),
        stats: response.data.stats.map((s: any) => ({
          name: s.stat.name,
          value: s.base_stat,
        })),
      };
    } catch (error) {
      throw new HttpException(
        'Pokémon não encontrado',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}

