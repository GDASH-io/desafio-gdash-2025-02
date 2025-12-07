import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { externalApi, Pokemon, PokemonDetail } from '../services/external';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Loader2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Explore() {
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetail | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['pokemons', page, limit],
    queryKeyHashFn: () => `pokemons-${page}-${limit}`,
    queryFn: () => externalApi.getPokemons(page, limit),
    enabled: !isSearching,
  });

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const pokemon = await externalApi.getPokemonByName(searchTerm.toLowerCase());
      setSelectedPokemon(pokemon);
    } catch (err) {
      alert('Pokémon não encontrado!');
    } finally {
      setIsSearching(false);
      setSearchTerm('');
    }
  };

  const handlePokemonClick = async (pokemon: Pokemon) => {
    try {
      const detail = await externalApi.getPokemonById(pokemon.id);
      setSelectedPokemon(detail);
    } catch (err) {
      console.error('Error fetching pokemon details:', err);
    }
  };

  const getTypeColor = (type: string | { name?: string; slot?: number }) => {
    // Handle different type formats from API
    let typeName = '';
    if (typeof type === 'string') {
      typeName = type;
    } else if (type && typeof type === 'object' && type.name) {
      typeName = type.name;
    }
    
    if (!typeName) {
      return 'bg-gray-500';
    }
    
    const colors: Record<string, string> = {
      normal: 'bg-gray-500',
      fire: 'bg-red-500',
      water: 'bg-blue-500',
      electric: 'bg-yellow-500',
      grass: 'bg-green-500',
      ice: 'bg-cyan-500',
      fighting: 'bg-orange-500',
      poison: 'bg-purple-500',
      ground: 'bg-amber-700',
      flying: 'bg-indigo-400',
      psychic: 'bg-pink-500',
      bug: 'bg-lime-500',
      rock: 'bg-stone-600',
      ghost: 'bg-violet-600',
      dragon: 'bg-indigo-600',
      dark: 'bg-gray-800',
      steel: 'bg-gray-400',
      fairy: 'bg-pink-300',
    };
    return colors[typeName.toLowerCase()] || 'bg-gray-500';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Explorar APIs Externas</h1>
          <p className="text-muted-foreground mt-2">
            Consulte dados de PokéAPI e Star Wars API
          </p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Buscar Pokémon</CardTitle>
          <CardDescription>Digite o nome do Pokémon para ver detalhes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Ex: pikachu, charizard..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isSearching && searchTerm.trim()) {
                  e.preventDefault();
                  handleSearch();
                }
              }}
            />
            <Button onClick={handleSearch} disabled={isSearching || !searchTerm.trim()}>
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pokemon List */}
      <Card>
        <CardHeader>
          <CardTitle>Pokémons</CardTitle>
          <CardDescription>
            {data && `Total: ${data.count} | Página ${data.page} de ${data.totalPages}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {error && (
            <div className="text-center py-12 text-destructive">
              Erro ao carregar Pokémons. Tente novamente.
            </div>
          )}

          {data && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data.results.map((pokemon) => (
                  <Card
                    key={pokemon.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handlePokemonClick(pokemon)}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col items-center space-y-2">
                        {pokemon.image ? (
                          <img
                            src={pokemon.image}
                            alt={pokemon.name}
                            className="w-24 h-24 object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/placeholder-pokemon.png';
                            }}
                          />
                        ) : (
                          <div className="w-24 h-24 bg-gray-200 rounded flex items-center justify-center">
                            <span className="text-gray-400">No Image</span>
                          </div>
                        )}
                        <div className="text-center">
                          <h3 className="font-semibold capitalize">{pokemon.name}</h3>
                          <p className="text-sm text-muted-foreground">#{pokemon.id}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 justify-center">
                          {pokemon.types.map((type, idx) => {
                            const typeName = typeof type === 'string' ? type : (type as any)?.name || (type as any)?.type?.name || 'unknown';
                            return (
                              <Badge key={idx} className={getTypeColor(typeName)}>
                                {typeName}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isLoading}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {data.page} de {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages || isLoading}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Pokemon Detail Dialog */}
      <Dialog open={!!selectedPokemon} onOpenChange={() => setSelectedPokemon(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedPokemon && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl capitalize">{selectedPokemon.name}</DialogTitle>
                <DialogDescription>ID: #{selectedPokemon.id}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {selectedPokemon.image && (
                  <div className="flex justify-center">
                    <img
                      src={selectedPokemon.image}
                      alt={selectedPokemon.name}
                      className="w-48 h-48 object-contain"
                    />
                  </div>
                )}

                <div>
                  <h3 className="font-semibold mb-2">Tipos</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPokemon.types.map((type, idx) => {
                      const typeName = typeof type === 'string' ? type : (type as any)?.name || (type as any)?.type?.name || 'unknown';
                      return (
                        <Badge key={idx} className={getTypeColor(typeName)}>
                          {typeName}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {selectedPokemon.height && (
                    <div>
                      <h3 className="font-semibold mb-1">Altura</h3>
                      <p className="text-muted-foreground">{selectedPokemon.height / 10}m</p>
                    </div>
                  )}
                  {selectedPokemon.weight && (
                    <div>
                      <h3 className="font-semibold mb-1">Peso</h3>
                      <p className="text-muted-foreground">{selectedPokemon.weight / 10}kg</p>
                    </div>
                  )}
                  {selectedPokemon.baseExperience && (
                    <div>
                      <h3 className="font-semibold mb-1">Experiência Base</h3>
                      <p className="text-muted-foreground">{selectedPokemon.baseExperience}</p>
                    </div>
                  )}
                </div>

                {selectedPokemon.abilities && selectedPokemon.abilities.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Habilidades</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedPokemon.abilities.map((ability, idx) => (
                        <Badge key={idx} variant="outline">
                          {ability.name}
                          {ability.isHidden && ' (Oculta)'}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPokemon.stats && selectedPokemon.stats.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Estatísticas</h3>
                    <div className="space-y-2">
                      {selectedPokemon.stats.map((stat, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="capitalize">{stat.name.replace('-', ' ')}</span>
                            <span>{stat.baseStat}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${(stat.baseStat / 255) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPokemon.moves && selectedPokemon.moves.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Movimentos (primeiros 10)</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedPokemon.moves.map((move, idx) => (
                        <Badge key={idx} variant="secondary">
                          {move.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}




