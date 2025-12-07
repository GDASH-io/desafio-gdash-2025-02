import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class ExternalApiService {
  private readonly logger = new Logger(ExternalApiService.name);
  private readonly pokemonApiUrl = 'https://pokeapi.co/api/v2';
  private readonly swapiUrl = 'https://swapi.dev/api';

  constructor(
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // ========== Pokemon API Methods ==========

  async getPokemons(page: number = 1, limit: number = 20) {
    try {
      const cacheKey = `pokemons:${page}:${limit}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug('Returning cached pokemons');
        return cached;
      }

      const offset = (page - 1) * limit;
      const response = await firstValueFrom(
        this.httpService.get(`${this.pokemonApiUrl}/pokemon`, {
          params: { offset, limit },
        }),
      );

      const pokemons = await Promise.all(
        response.data.results.map(async (pokemon: any) => {
          const details = await this.getPokemonDetails(pokemon.name);
          return {
            id: details.id,
            name: pokemon.name,
            url: pokemon.url,
            image: details.sprites?.front_default || null,
            types: details.types?.map((t: any) => t.type.name) || [],
            height: details.height,
            weight: details.weight,
          };
        }),
      );

      const result = {
        count: response.data.count,
        page,
        limit,
        totalPages: Math.ceil(response.data.count / limit),
        results: pokemons,
      };

      await this.cacheManager.set(cacheKey, result, 3600000); // 1 hour
      return result;
    } catch (error) {
      this.logger.error(`Error fetching pokemons: ${error.message}`);
      throw new HttpException(
        'Failed to fetch pokemons',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getPokemonById(id: number) {
    try {
      const cacheKey = `pokemon:${id}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Returning cached pokemon ${id}`);
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.pokemonApiUrl}/pokemon/${id}`),
      );

      const pokemon = {
        id: response.data.id,
        name: response.data.name,
        image: response.data.sprites?.front_default || null,
        types: response.data.types?.map((t: any) => ({
          name: t.type.name,
          slot: t.slot,
        })),
        height: response.data.height,
        weight: response.data.weight,
        baseExperience: response.data.base_experience,
        abilities: response.data.abilities?.map((a: any) => ({
          name: a.ability.name,
          isHidden: a.is_hidden,
        })),
        stats: response.data.stats?.map((s: any) => ({
          name: s.stat.name,
          baseStat: s.base_stat,
        })),
        moves: response.data.moves?.slice(0, 10).map((m: any) => ({
          name: m.move.name,
        })),
      };

      await this.cacheManager.set(cacheKey, pokemon, 3600000); // 1 hour
      return pokemon;
    } catch (error) {
      this.logger.error(`Error fetching pokemon ${id}: ${error.message}`);
      throw new HttpException(
        `Pokemon with ID ${id} not found`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getPokemonByName(name: string) {
    try {
      const cacheKey = `pokemon:name:${name}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Returning cached pokemon ${name}`);
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.pokemonApiUrl}/pokemon/${name.toLowerCase()}`),
      );

      const pokemon = {
        id: response.data.id,
        name: response.data.name,
        image: response.data.sprites?.front_default || null,
        types: response.data.types?.map((t: any) => ({
          name: t.type.name,
          slot: t.slot,
        })),
        height: response.data.height,
        weight: response.data.weight,
        baseExperience: response.data.base_experience,
        abilities: response.data.abilities?.map((a: any) => ({
          name: a.ability.name,
          isHidden: a.is_hidden,
        })),
        stats: response.data.stats?.map((s: any) => ({
          name: s.stat.name,
          baseStat: s.base_stat,
        })),
        moves: response.data.moves?.slice(0, 10).map((m: any) => ({
          name: m.move.name,
        })),
      };

      await this.cacheManager.set(cacheKey, pokemon, 3600000); // 1 hour
      return pokemon;
    } catch (error) {
      this.logger.error(`Error fetching pokemon ${name}: ${error.message}`);
      throw new HttpException(
        `Pokemon ${name} not found`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  private async getPokemonDetails(name: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.pokemonApiUrl}/pokemon/${name}`),
      );
      return response.data;
    } catch (error) {
      this.logger.warn(`Error fetching pokemon details for ${name}`);
      return {};
    }
  }

  // ========== Star Wars API Methods ==========

  async getStarWarsPeople(page: number = 1) {
    try {
      const cacheKey = `swapi:people:${page}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug('Returning cached Star Wars people');
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.swapiUrl}/people`, {
          params: { page },
        }),
      );

      const result = {
        count: response.data.count,
        page,
        next: response.data.next,
        previous: response.data.previous,
        results: response.data.results.map((person: any) => ({
          name: person.name,
          height: person.height,
          mass: person.mass,
          hairColor: person.hair_color,
          skinColor: person.skin_color,
          eyeColor: person.eye_color,
          birthYear: person.birth_year,
          gender: person.gender,
          homeworld: person.homeworld,
          films: person.films,
          species: person.species,
          vehicles: person.vehicles,
          starships: person.starships,
          created: person.created,
          edited: person.edited,
          url: person.url,
        })),
      };

      await this.cacheManager.set(cacheKey, result, 3600000); // 1 hour
      return result;
    } catch (error) {
      this.logger.error(`Error fetching Star Wars people: ${error.message}`);
      throw new HttpException(
        'Failed to fetch Star Wars people',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getStarWarsPerson(id: number) {
    try {
      const cacheKey = `swapi:person:${id}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Returning cached Star Wars person ${id}`);
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.swapiUrl}/people/${id}`),
      );

      const person = {
        name: response.data.name,
        height: response.data.height,
        mass: response.data.mass,
        hairColor: response.data.hair_color,
        skinColor: response.data.skin_color,
        eyeColor: response.data.eye_color,
        birthYear: response.data.birth_year,
        gender: response.data.gender,
        homeworld: response.data.homeworld,
        films: response.data.films,
        species: response.data.species,
        vehicles: response.data.vehicles,
        starships: response.data.starships,
        created: response.data.created,
        edited: response.data.edited,
        url: response.data.url,
      };

      await this.cacheManager.set(cacheKey, person, 3600000); // 1 hour
      return person;
    } catch (error) {
      this.logger.error(`Error fetching Star Wars person ${id}: ${error.message}`);
      throw new HttpException(
        `Star Wars person with ID ${id} not found`,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}




