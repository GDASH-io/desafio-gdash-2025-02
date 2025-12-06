import { useState, useEffect } from 'react'
import { getPokemonList } from '@/services/pokemon.service'
import type { Pokemon } from '@/@types'
import Sidebar from '@/components/sidebar'
import PokemonCard from '@/components/pokemon'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Search } from 'lucide-react'

export default function Pokemon() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [pokemons, setPokemons] = useState<Pokemon[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const limit = 20

  const fetchPokemons = async (currentPage: number) => {
    setIsLoading(true)
    setError(null)

    try {
      const offset = (currentPage - 1) * limit
      const data = await getPokemonList(offset, limit)
      setPokemons(data.results)
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar Pokémons')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPokemons(page)
  }, [page])

  const filteredPokemon = pokemons?.filter((pokemon) =>
    pokemon?.name?.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar />

      <div className="flex-1">
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-black text-zinc-950 dark:text-zinc-50">
              Pokédex
            </h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">
              Explore o mundo Pokémon
            </p>
          </div>

          <div className="mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar Pokémon..."
                className="border-zinc-200 bg-white pl-10 text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-8">
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-80 w-full bg-zinc-200 dark:bg-zinc-800" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredPokemon?.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} />
              ))}
            </div>
          )}

          <div className="mt-8 flex justify-center gap-4">
            <Button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              variant="outline"
              className="border-zinc-200 text-zinc-950 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              Anterior
            </Button>
            <span className="flex items-center px-4 font-bold text-zinc-950 dark:text-zinc-50">
              Página {page}
            </span>
            <Button
              onClick={() => setPage((p) => p + 1)}
              className="bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Próxima
            </Button>
          </div>
        </main>
      </div>
    </div>
  )
}
