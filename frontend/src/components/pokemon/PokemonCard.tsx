import { Card, CardHeader, CardContent } from "@/components/ui/card";
import type { Pokemon } from "@/types/pokemon";

interface Props {
  pokemon: Pokemon;
}

export function PokemonCard({ pokemon }: Props) {
  return (
    <Card
      className="border border-primary/40 shadow-lg bg-secondary/40 backdrop-blur-sm
                 hover:border-primary hover:shadow-primary/40 transition-all duration-300"
    >
      <CardHeader>
        <h2 className="text-xl font-bold capitalize">{pokemon.name}</h2>
        <p className="text-sm text-muted-foreground">
          #{pokemon.id}
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        <img
          src={pokemon.image}
          alt={pokemon.name}
          className="w-full h-40 object-contain"
        />

        <div className="flex flex-wrap gap-2">
          {pokemon.types.map((t) => (
            <span
              key={t}
              className="px-2 py-1 text-xs rounded-md bg-primary/20 text-primary"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="space-y-1 text-sm">
          <p><span className="font-semibold">Height:</span> {pokemon.height}</p>
          <p><span className="font-semibold">Weight:</span> {pokemon.weight}</p>
          <p><span className="font-semibold">Base EXP:</span> {pokemon.base_experience}</p>
        </div>

        <div className="pt-2">
          <h3 className="font-semibold mb-2 text-primary">Stats</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {pokemon.stats.map((s) => (
              <div key={s.name} className="flex justify-between border-b border-border pb-1">
                <span className="capitalize">{s.name}</span>
                <span>{s.base}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
