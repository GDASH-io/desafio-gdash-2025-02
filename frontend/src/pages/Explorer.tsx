import { useEffect, useState } from 'react';
import { pokemonAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

interface Pokemon {
  name: string;
  url: string;
}

interface PokemonDetails {
  name: string;
  id: number;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
}

export function Explorer() {
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 20;

  useEffect(() => {
    loadPokemonList();
  }, [offset]);

  const loadPokemonList = async () => {
    try {
      setLoading(true);
      const response = await pokemonAPI.getList(offset, limit);
      setPokemonList(response.data.results);
      setTotalCount(response.data.count);
    } catch (error) {
      console.error('Error loading Pokemon list:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPokemonDetails = async (nameOrId: string) => {
    try {
      setDetailsLoading(true);
      const response = await pokemonAPI.getDetails(nameOrId);
      setSelectedPokemon(response.data);
    } catch (error) {
      console.error('Error loading Pokemon details:', error);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handlePrevPage = () => {
    if (offset > 0) {
      setOffset(offset - limit);
    }
  };

  const handleNextPage = () => {
    if (offset + limit < totalCount) {
      setOffset(offset + limit);
    }
  };

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(totalCount / limit);

  if (loading && pokemonList.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Explorador de Pokémon</h1>
        <p className="text-muted-foreground">
          Navegue e explore Pokémon usando a PokéAPI
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Lista de Pokémon</CardTitle>
            <CardDescription>
              Página {currentPage} de {totalPages} ({totalCount} no total)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 md:grid-cols-2">
              {pokemonList.map((pokemon) => (
                <button
                  key={pokemon.name}
                  onClick={() => loadPokemonDetails(pokemon.name)}
                  className="p-3 text-left rounded-lg border hover:bg-accent hover:border-primary transition-colors capitalize"
                >
                  {pokemon.name}
                </button>
              ))}
            </div>
            
            <div className="flex items-center justify-between mt-6 pt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevPage}
                disabled={offset === 0 || loading}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={handleNextPage}
                disabled={offset + limit >= totalCount || loading}
              >
                Próximo
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalhes</CardTitle>
            <CardDescription>
              {selectedPokemon ? 'Informações do Pokémon' : 'Selecione um Pokémon para ver detalhes'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {detailsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : selectedPokemon ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <img
                    src={selectedPokemon.sprites.other['official-artwork'].front_default || selectedPokemon.sprites.front_default}
                    alt={selectedPokemon.name}
                    className="w-48 h-48 object-contain"
                  />
                </div>
                
                <div className="text-center">
                  <h3 className="text-2xl font-bold capitalize">{selectedPokemon.name}</h3>
                  <p className="text-sm text-muted-foreground">#{selectedPokemon.id}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm font-medium">Altura</span>
                    <span className="text-sm text-muted-foreground">{selectedPokemon.height / 10}m</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-sm font-medium">Peso</span>
                    <span className="text-sm text-muted-foreground">{selectedPokemon.weight / 10}kg</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-sm font-medium">Tipos</span>
                    <div className="flex gap-2">
                      {selectedPokemon.types.map((t) => (
                        <span
                          key={t.type.name}
                          className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-primary/10 text-primary capitalize"
                        >
                          {t.type.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                Click on a Pokémon to see its details
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
