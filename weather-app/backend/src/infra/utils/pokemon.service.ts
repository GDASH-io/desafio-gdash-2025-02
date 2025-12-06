import { Injectable } from '@nestjs/common';

@Injectable()
export class PokemonService {
  private readonly POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

  async getPokemonList(offset: number = 0, limit: number = 20) {
    const url = `${this.POKEAPI_BASE_URL}/pokemon?offset=${offset}&limit=${limit}`;

    const response = await fetch(url);
    const data = await response.json();

    const pokemonWithDetails = await Promise.all(
      data.results.map(async (pokemon: any) => {
        const detailsResponse = await fetch(pokemon.url);
        const details = await detailsResponse.json();

        return {
          id: details.id,
          name: details.name,
          image: details.sprites.other['official-artwork'].front_default,
          types: details.types.map((t: any) => ({
            type: {
              name: t.type.name,
            },
          })),
          height: details.height,
          weight: details.weight,
          sprites: {
            other: {
              'official-artwork': {
                front_default:
                  details.sprites.other['official-artwork'].front_default,
              },
            },
          },
        };
      }),
    );

    const currentPage = Math.floor(offset / limit) + 1;

    return {
      count: data.count,
      next: data.next,
      previous: data.previous,
      results: pokemonWithDetails,
      pagination: {
        offset,
        limit,
        currentPage,
        totalPages: Math.ceil(data.count / limit),
      },
    };
  }

  async getPokemonById(id: string) {
    const url = `${this.POKEAPI_BASE_URL}/pokemon/${id}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Pokemon not found');
    }

    const data = await response.json();

    return {
      id: data.id,
      name: data.name,
      height: data.height,
      weight: data.weight,
      image: data.sprites.other['official-artwork'].front_default,
      types: data.types.map((t: any) => ({
        name: t.type.name,
        slot: t.slot,
      })),
      stats: data.stats.map((s: any) => ({
        name: s.stat.name,
        value: s.base_stat,
      })),
      abilities: data.abilities.map((a: any) => ({
        name: a.ability.name,
        isHidden: a.is_hidden,
      })),
    };
  }
}
