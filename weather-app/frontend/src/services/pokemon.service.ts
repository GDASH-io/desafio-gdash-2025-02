import { api } from '@/services/api'
import type { Pokemon } from '@/@types'

interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Pokemon[]
  pagination: {
    offset: number
    limit: number
    currentPage: number
    totalPages: number
  }
}

export async function getPokemonList(offset: number, limit: number): Promise<PokemonListResponse> {
  const response = await api.get<PokemonListResponse>('/pokemon', {
    params: { offset, limit },
  })
  return response.data
}

export async function getPokemonById(id: string): Promise<Pokemon> {
  const response = await api.get<Pokemon>(`/pokemon/${id}`)
  return response.data
}
