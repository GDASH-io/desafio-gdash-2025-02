import { useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Pokemon {
    name: string;
    url: string;
}

interface PokemonDetail {
    name: string;
    height: number;
    weight: number;
    sprites: {
        front_default: string;
    };
    types: Array<{
        type: {
            name: string;
        };
    }>;
    abilities: Array<{
        ability: {
            name: string;
        };
    }>;
}

export default function Explorer() {
    const [pokemons, setPokemons] = useState<Pokemon[]>([]);
    const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetail | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const { toast } = useToast();

    const token = localStorage.getItem('token');
    const limit = 20;

    const fetchPokemons = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `${API_URL}/external/pokemon?limit=${limit}&offset=${page * limit}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setPokemons(response.data.results);
            setTotalCount(response.data.count);
        } catch {
            toast({
                title: 'Erro ao carregar Pokémons',
                description: 'Não foi possível carregar a lista de Pokémons.',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPokemons();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    const handleViewDetails = async (name: string) => {
        try {
            const response = await axios.get(`${API_URL}/external/pokemon/${name}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setSelectedPokemon(response.data);
            setDialogOpen(true);
        } catch {
            toast({
                title: 'Erro ao carregar detalhes',
                description: 'Não foi possível carregar os detalhes do Pokémon.',
                variant: 'destructive',
            });
        }
    };

    const totalPages = Math.ceil(totalCount / limit);

    if (loading && pokemons.length === 0) {
        return <div className="flex justify-center items-center h-64">Carregando...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold">Explorador de Pokémons</h2>
                <p className="text-muted-foreground">
                    Navegue pela PokéAPI e descubra informações sobre Pokémons
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {pokemons.map((pokemon) => (
                    <Card
                        key={pokemon.name}
                        className="cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => handleViewDetails(pokemon.name)}
                    >
                        <CardHeader>
                            <CardTitle className="capitalize">{pokemon.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full">
                                Ver Detalhes
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="flex justify-center items-center gap-4">
                <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0 || loading}
                >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                    Página {page + 1} de {totalPages}
                </span>
                <Button
                    variant="outline"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= totalPages - 1 || loading}
                >
                    Próxima
                    <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="capitalize">{selectedPokemon?.name}</DialogTitle>
                        <DialogDescription>Detalhes do Pokémon</DialogDescription>
                    </DialogHeader>
                    {selectedPokemon && (
                        <div className="space-y-4">
                            <div className="flex justify-center">
                                <img
                                    src={selectedPokemon.sprites.front_default}
                                    alt={selectedPokemon.name}
                                    className="w-48 h-48"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium">Altura</p>
                                    <p className="text-2xl font-bold">{selectedPokemon.height / 10}m</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Peso</p>
                                    <p className="text-2xl font-bold">{selectedPokemon.weight / 10}kg</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium mb-2">Tipos</p>
                                <div className="flex gap-2">
                                    {selectedPokemon.types.map((type) => (
                                        <span
                                            key={type.type.name}
                                            className="px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm capitalize"
                                        >
                                            {type.type.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium mb-2">Habilidades</p>
                                <div className="flex flex-wrap gap-2">
                                    {selectedPokemon.abilities.map((ability) => (
                                        <span
                                            key={ability.ability.name}
                                            className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm capitalize"
                                        >
                                            {ability.ability.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
