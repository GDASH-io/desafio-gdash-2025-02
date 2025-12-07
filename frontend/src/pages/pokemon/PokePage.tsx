import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PokemonCard } from "@/components/pokemon/PokemonCard";
import type { Pokemon } from "@/types/pokemon";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PokePage() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { toast } = useToast();

  useEffect(() => {
    fetchPokemons();
  }, [page]);

  const fetchPokemons = async () => {
    setIsLoading(true);

    try {
      const res = await api.get<{ data:Pokemon[] }>("/api/pokemon", {
        params: {
          page,
          page_size: pageSize,
        },
      });

      setPokemons(res.data.data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar pokémons",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const nextPage = () => {
    if (pokemons.length === pageSize) setPage((p) => p + 1);
  };

  const prevPage = () => {
    if (page > 1) setPage((p) => p - 1);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Pokédex</h1>
        <p className="text-muted-foreground">Explore os pokémons</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Pokémons</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-muted-foreground">Carregando...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {pokemons.map((p) => (
                <PokemonCard key={p.id} pokemon={p} />
              ))}
            </div>
          )}

          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={prevPage}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            <span className="text-sm text-muted-foreground">
              Página {page}
            </span>

            <Button
              variant="outline"
              disabled={pokemons.length < pageSize}
              onClick={nextPage}
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
