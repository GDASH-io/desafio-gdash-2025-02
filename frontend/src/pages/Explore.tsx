import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { pokemonService, type Pokemon, type PokemonDetail } from '../services/pokemon.service';
import { useParams, useNavigate } from 'react-router-dom';

export const Explore = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPokemon(id);
    } else {
      loadPokemons();
    }
  }, [id, page]);

  const loadPokemons = async () => {
    try {
      setLoading(true);
      const data = await pokemonService.getPokemons(page, 20);
      setPokemons(data.data);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Erro ao carregar Pokémons:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPokemon = async (id: string) => {
    try {
      setLoading(true);
      const data = await pokemonService.getPokemon(id);
      setPokemon(data);
    } catch (error) {
      console.error('Erro ao carregar Pokémon:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6">Carregando...</div>;
  }

  if (pokemon) {
    return (
      <div className="p-6">
        <Button onClick={() => navigate('/explore')} className="mb-4">← Voltar</Button>
        <Card>
          <CardHeader>
            <CardTitle className="capitalize">{pokemon.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <img src={pokemon.image} alt={pokemon.name} className="w-32 h-32" />
              <div>
                <div className="text-sm text-muted-foreground">Tipos</div>
                <div className="flex space-x-2 mt-1">
                  {pokemon.types.map((type) => (
                    <span key={type} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm capitalize">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Altura</div>
                <div className="text-lg font-semibold">{pokemon.height / 10}m</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Peso</div>
                <div className="text-lg font-semibold">{pokemon.weight / 10}kg</div>
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">Habilidades</div>
              <div className="flex flex-wrap gap-2">
                {pokemon.abilities.map((ability) => (
                  <span key={ability} className="px-2 py-1 bg-gray-100 rounded text-sm capitalize">
                    {ability}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">Estatísticas</div>
              <div className="space-y-2">
                {pokemon.stats.map((stat) => (
                  <div key={stat.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize">{stat.name.replace('-', ' ')}</span>
                      <span className="font-semibold">{stat.value}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(stat.value / 255) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Explorar Pokémons</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {pokemons.map((p) => (
          <Card key={p.id} className="cursor-pointer hover:shadow-lg transition" onClick={() => navigate(`/explore/${p.id}`)}>
            <CardContent className="p-4">
              <img src={p.image} alt={p.name} className="w-full h-32 object-contain mb-2" />
              <div className="text-center">
                <div className="font-semibold capitalize">{p.name}</div>
                <div className="flex justify-center space-x-1 mt-2">
                  {p.types.map((type) => (
                    <span key={type} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs capitalize">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="flex justify-center space-x-2">
        <Button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
          Anterior
        </Button>
        <span className="px-4 py-2">Página {page} de {totalPages}</span>
        <Button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
          Próxima
        </Button>
      </div>
    </div>
  );
};

