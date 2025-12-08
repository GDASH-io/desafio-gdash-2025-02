import api from './api';

export interface Pokemon {
  id: number;
  name: string;
  image: string;
  types: string[];
}

export interface PokemonDetail extends Pokemon {
  height: number;
  weight: number;
  abilities: string[];
  stats: { name: string; value: number }[];
}

export interface PokemonsResponse {
  data: Pokemon[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const pokemonService = {
  getPokemons: async (page = 1, limit = 20): Promise<PokemonsResponse> => {
    const response = await api.get<PokemonsResponse>(`/api/external/pokemon?page=${page}&limit=${limit}`);
    return response.data;
  },
  
  getPokemon: async (id: string): Promise<PokemonDetail> => {
    const response = await api.get<PokemonDetail>(`/api/external/pokemon/${id}`);
    return response.data;
  },
};

