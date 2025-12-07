export interface PokemonStat {
  name: string;
  base: number;
}

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  types: string[];
  abilities: string[];
  stats: PokemonStat[];
  image: string;
  sprites: {
    front_default: string;
    back_default: string;
    artwork: string;
  };
}
