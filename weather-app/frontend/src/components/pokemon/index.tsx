import type { Pokemon } from '@/@types'
import { capitalizeFirst } from '@/lib/utils'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface PokemonCardProps {
  pokemon: Pokemon
}

const typeColors: Record<string, string> = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  grass: 'bg-green-500',
  electric: 'bg-yellow-400',
  ice: 'bg-cyan-400',
  fighting: 'bg-orange-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-yellow-700',
  ghost: 'bg-purple-700',
  dragon: 'bg-indigo-600',
  dark: 'bg-gray-700',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-400',
}

export default function PokemonCard({ pokemon }: PokemonCardProps) {
  if (!pokemon) return null
  if (!pokemon.types || !Array.isArray(pokemon.types) || pokemon.types.length === 0) return null

  const mainType = pokemon.types[0]?.type?.name || 'normal'
  
  const spriteUrl = pokemon.image || 
    pokemon.sprites?.other?.['official-artwork']?.front_default ||
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`

  return (
    <Card className="group overflow-hidden transition-all hover:scale-105 hover:shadow-2xl">
      <CardHeader className={`${typeColors[mainType] || 'bg-gray-400'} p-6`}>
        <div className="flex justify-center">
          <img
            src={spriteUrl}
            alt={pokemon.name || 'Pokemon'}
            className="h-40 w-40 transition-transform group-hover:scale-110"
            onError={(e) => {
              const target = e.currentTarget
              if (target.src.includes('githubusercontent')) {
                target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`
              } else {
                target.style.display = 'none'
                const parent = target.parentElement
                if (parent) {
                  parent.innerHTML = '<div class="flex h-40 w-40 items-center justify-center text-white"><span class="text-4xl font-bold">?</span></div>'
                }
              }
            }}
          />
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="mb-2 text-sm font-bold text-muted-foreground">
          #{String(pokemon.id || 0).padStart(3, '0')}
        </div>

        <h3 className="mb-4 text-2xl font-black text-foreground">
          {capitalizeFirst(pokemon.name || 'Unknown')}
        </h3>

        <div className="mb-4 flex flex-wrap gap-2">
          {pokemon.types
            .filter((type) => type?.type?.name)
            .map((type, index) => (
              <Badge
                key={`${type.type.name}-${index}`}
                className={`${typeColors[type.type.name] || 'bg-gray-400'} text-white hover:opacity-90`}
              >
                {capitalizeFirst(type.type.name)}
              </Badge>
            ))}
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-bold text-muted-foreground">Altura</p>
            <p className="font-black text-foreground">
              {((pokemon.height || 0) / 10).toFixed(1)}m
            </p>
          </div>
          <div>
            <p className="font-bold text-muted-foreground">Peso</p>
            <p className="font-black text-foreground">
              {((pokemon.weight || 0) / 10).toFixed(1)}kg
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
