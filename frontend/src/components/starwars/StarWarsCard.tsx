import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { StarWarsCharacter } from "@/types/starwars";

interface Props {
  character: StarWarsCharacter;
}

export function StarWarsCard({ character }: Props) {
  return (
    <Card
      className="border border-primary/40 shadow-lg 
                 bg-secondary/40 backdrop-blur-sm
                 hover:border-primary hover:shadow-primary/40 
                 transition-all duration-300"
    >
      <CardHeader>
        <h2 className="text-xl font-bold">{character.name}</h2>
        <p className="text-sm text-muted-foreground">
          Nascido em {character.birth_year}
        </p>
      </CardHeader>

      <CardContent className="space-y-2">
        <p className="text-sm">
          <strong>Altura:</strong> {character.height} cm
        </p>
        <p className="text-sm">
          <strong>Peso:</strong> {character.mass} kg
        </p>
        <p className="text-sm">
          <strong>Gênero:</strong> {character.gender}
        </p>
        <p className="text-sm">
          <strong>Cor dos olhos:</strong> {character.eye_color}
        </p>
        <p className="text-sm">
          <strong>Filmes:</strong> {character.films.length}
        </p>
        <p className="text-sm">
          <strong>Veículos:</strong> {character.vehicles.length}
        </p>
        <p className="text-sm">
          <strong>Naves:</strong> {character.starships.length}
        </p>
      </CardContent>
    </Card>
  );
}
