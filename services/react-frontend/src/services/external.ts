import api from './api';

export interface Pokemon {
  id: number;
  name: string;
  url?: string;
  image: string | null;
  types: string[] | Array<{ name: string; slot?: number }>;
  height?: number;
  weight?: number;
}

export interface PokemonListResponse {
  count: number;
  page: number;
  limit: number;
  totalPages: number;
  results: Pokemon[];
}

export interface PokemonDetail extends Pokemon {
  baseExperience?: number;
  abilities?: Array<{ name: string; isHidden: boolean }>;
  stats?: Array<{ name: string; baseStat: number }>;
  moves?: Array<{ name: string }>;
}

export const externalApi = {
  // Pokemon endpoints
  getPokemons: async (page: number = 1, limit: number = 20): Promise<PokemonListResponse> => {
    const response = await api.get<PokemonListResponse>('/external/pokemon', {
      params: { page, limit },
    });
    return response.data;
  },

  getPokemonById: async (id: number): Promise<PokemonDetail> => {
    const response = await api.get<PokemonDetail>(`/external/pokemon/${id}`);
    return response.data;
  },

  getPokemonByName: async (name: string): Promise<PokemonDetail> => {
    const response = await api.get<PokemonDetail>(`/external/pokemon/name/${name}`);
    return response.data;
  },

  // Star Wars endpoints
  getStarWarsPeople: async (page: number = 1) => {
    const response = await api.get('/external/star-wars/people', {
      params: { page },
    });
    return response.data;
  },

  getStarWarsPerson: async (id: number) => {
    const response = await api.get(`/external/star-wars/people/${id}`);
    return response.data;
  },
};




