import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StarWarsCard } from "@/components/starwars/StarWarsCard";

interface SwCharacter {
  name: string;
  height: string;
  mass: string;
  hair_color: string;
  skin_color: string;
  eye_color: string;
  birth_year: string;
  gender: string;
  films: string[];
  vehicles: string[];
  starships: string[];
  url: string;
}

export function StarWarsPage() {
  const [characters, setCharacters] = useState<SwCharacter[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);

  const { toast } = useToast();

  useEffect(() => {
    fetchCharacters();
  }, [page]);

  const fetchCharacters = async () => {
    setIsLoading(true);

    try {
      const res = await api.get<{ data: SwCharacter[] }>("/api/swapi", {
        params: { page },
      });

      setCharacters(res.data.data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao carregar personagens de Star Wars",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const nextPage = () => {
    if (characters.length > 0) setPage((p) => p + 1);
  };

  const prevPage = () => {
    if (page > 1) setPage((p) => p - 1);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Personagens de Star Wars</h1>
        <p className="text-muted-foreground">
          Explore personagens icônicos dos filmes
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Personagens</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-muted-foreground">Carregando...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {characters.map((c) => (
                <StarWarsCard key={c.url} character={c} />
              ))}
            </div>
          )}

          {/* Paginação */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button variant="outline" disabled={page === 1} onClick={prevPage}>
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            <span className="text-sm text-muted-foreground">
              Página {page}
            </span>

            <Button
              variant="outline"
              disabled={characters.length === 0}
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
