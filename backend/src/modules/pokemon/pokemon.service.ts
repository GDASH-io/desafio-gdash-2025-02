import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PokemonService {
  private readonly BASE_URL = 'https://pokeapi.co/api/v2/pokemon';

  constructor(private http: HttpService) {}

  async list(page: number, pageSize: number) {
    const offset = (page - 1) * pageSize;
    const url = `${this.BASE_URL}?offset=${offset}&limit=${pageSize}`;

    try {
      const { data } = await firstValueFrom(this.http.get(url));

      const results = data.results.map((p) => {
        const parts = p.url.split('/').filter(Boolean);
        const id = parseInt(parts[parts.length - 1]);
        return { id, name: p.name };
      });

      const detailed = await Promise.all(
        results.map((pokemon) => this.fetchPokemonDetails(pokemon.id))
      );

      return {
        data: detailed,
        meta: {
          count: data.count,
          next: data.next,
          previous: data.previous,
          page,
          page_size: pageSize,
        },
      };
    } catch (err) {
      console.error(err);
      throw new ServiceUnavailableException('PokéAPI offline ou falhou');
    }
  }

  private async fetchPokemonDetails(id: number) {
    const url = `${this.BASE_URL}/${id}`;

    try {
      const { data } = await firstValueFrom(this.http.get(url));

      return {
        id: data.id,
        name: data.name,
        height: data.height,
        weight: data.weight,
        base_experience: data.base_experience,

        types: data.types.map((t) => t.type.name),

        abilities: data.abilities.map((a) => a.ability.name),

        stats: data.stats.map((s) => ({
          name: s.stat.name,
          base: s.base_stat,
        })),

        image: data.sprites.other['official-artwork'].front_default,

        sprites: {
          front_default: data.sprites.front_default,
          back_default: data.sprites.back_default,
          artwork: data.sprites.other['official-artwork'].front_default,
        },
      };
    } catch (err) {
      return {
        id,
        error: true,
        message: 'Erro ao buscar detalhes do Pokémon',
      };
    }
  }
}
