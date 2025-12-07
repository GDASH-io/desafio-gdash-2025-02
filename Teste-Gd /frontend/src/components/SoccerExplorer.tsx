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
import { ChevronLeft, ChevronRight, Trophy, Users, MapPin, CloudRain } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Team {
    id: string;
    name: string;
    logo: string;
}

interface TeamDetail {
    idTeam: string;
    strTeam: string;
    strAlternate: string;
    intFormedYear: string;
    strStadium: string;
    strStadiumThumb: string;
    strDescriptionPT: string;
    strBadge: string;
    strJersey: string;
    strStadiumLocation: string;
    strWebsite: string;
}

interface WeatherData {
    city: string;
    current: {
        temperature_2m: number;
        rain: number;
    };
    units: {
        temperature_2m: string;
        rain: string;
    };
}

export default function SoccerExplorer() {
    const [teams, setTeams] = useState<Team[]>([]);
    const [selectedTeam, setSelectedTeam] = useState<TeamDetail | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const { toast } = useToast();

    const token = localStorage.getItem('token');
    const limit = 12;

    const fetchTeams = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `${API_URL}/external/teams?limit=${limit}&offset=${page * limit}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setTeams(Array.isArray(response.data.results) ? response.data.results : []);
            setTotalCount(response.data.count);
        } catch (error: any) {
            console.error('Erro detalhado:', error);
            toast({
                title: 'Erro ao carregar Times',
                description: error.response
                    ? `Erro ${error.response.status}: ${error.response.data?.message || 'Erro no servidor'}`
                    : `Erro de conexão: ${error.message}`,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, [page]);

    const fetchWeather = async (city: string) => {
        try {
            const response = await axios.get(`${API_URL}/api/weather/current/${city}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.error) {
                setWeather(null);
            } else {
                setWeather(response.data);
            }
        } catch (e) {
            console.error(e);
            setWeather(null);
        }
    };

    const handleViewDetails = async (name: string) => {
        try {
            const response = await axios.get(`${API_URL}/external/teams/${name}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const teamData = response.data;
            setSelectedTeam(teamData);
            setDialogOpen(true);
            setWeather(null);

            if (teamData.strStadiumLocation) {
                fetchWeather(teamData.strStadiumLocation);
            }
        } catch {
            toast({
                title: 'Erro ao carregar detalhes',
                description: 'Não foi possível carregar os detalhes do time.',
                variant: 'destructive',
            });
        }
    };

    const totalPages = Math.ceil(totalCount / limit);

    if (loading && teams.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-xl font-medium text-primary animate-pulse">
                    Carregando times...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8 text-foreground">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                        Brasileirão Série A
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Explore os times da elite do futebol brasileiro
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {(Array.isArray(teams) ? teams : []).map((team) => (
                        <Card
                            key={team.id}
                            className="cursor-pointer hover:shadow-xl transition-all hover:border-primary/50 bg-card border-border group overflow-hidden"
                            onClick={() => handleViewDetails(team.name)}
                        >
                            <CardHeader className="flex flex-col items-center p-6 bg-muted/20">
                                <div className="w-32 h-32 relative mb-4 transition-transform group-hover:scale-110 duration-300">
                                    <img
                                        src={team.logo}
                                        alt={team.name}
                                        className="w-full h-full object-contain drop-shadow-lg"
                                    />
                                </div>
                                <CardTitle className="text-xl font-bold text-center text-foreground">{team.name}</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                <Button variant="outline" className="w-full border-primary/20 hover:bg-primary/10 hover:text-primary">
                                    Ver Detalhes
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="flex justify-center items-center gap-4 pt-8">
                    <Button
                        variant="outline"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0 || loading}
                        className="border-border hover:bg-muted"
                    >
                        <ChevronLeft className="h-4 w-4 mr-2" />
                        Anterior
                    </Button>
                    <span className="text-sm text-muted-foreground font-medium">
                        Página {page + 1} de {totalPages || 1}
                    </span>
                    <Button
                        variant="outline"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={page >= totalPages - 1 || loading}
                        className="border-border hover:bg-muted"
                    >
                        Próxima
                        <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                </div>

                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent className="max-w-3xl bg-card border-border text-foreground">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                                {selectedTeam?.strTeam}
                                <span className="text-sm font-normal text-muted-foreground px-2 py-1 bg-muted rounded-full">
                                    Fundado em {selectedTeam?.intFormedYear}
                                </span>
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground">Detalhes do Clube</DialogDescription>
                        </DialogHeader>
                        {selectedTeam && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
                                <div className="flex flex-col items-center space-y-4">
                                    <img
                                        src={selectedTeam.strBadge}
                                        alt={selectedTeam.strTeam}
                                        className="w-48 h-48 object-contain drop-shadow-2xl"
                                    />
                                    {selectedTeam.strJersey && (
                                        <div className="w-24 h-24 opacity-80">
                                            <img src={selectedTeam.strJersey} alt="Camisa" className="w-full h-full object-contain" />
                                        </div>
                                    )}
                                </div>

                                <div className="md:col-span-2 space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-muted/30 p-4 rounded-lg border border-border">
                                            <div className="flex items-center gap-2 text-primary mb-1">
                                                <MapPin className="h-4 w-4" />
                                                <span className="text-sm font-medium">Estádio</span>
                                            </div>
                                            <p className="font-semibold text-lg">{selectedTeam.strStadium}</p>
                                        </div>
                                        <div className="bg-muted/30 p-4 rounded-lg border border-border">
                                            <div className="flex items-center gap-2 text-primary mb-1">
                                                <Trophy className="h-4 w-4" />
                                                <span className="text-sm font-medium">Esporte</span>
                                            </div>
                                            <p className="font-semibold text-lg">Futebol</p>
                                        </div>
                                    </div>

                                    {weather && (
                                        <div className="bg-muted/30 p-4 rounded-lg border border-border mt-4 animate-in fade-in slide-in-from-bottom-4">
                                            <div className="flex items-center gap-2 text-primary mb-3">
                                                <CloudRain className="h-4 w-4" />
                                                <span className="text-sm font-medium">Clima em {weather.city}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-2xl font-bold">{weather.current.temperature_2m}{weather.units.temperature_2m}</p>
                                                    <p className="text-xs text-muted-foreground">Temperatura</p>
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold">{weather.current.rain}{weather.units.rain}</p>
                                                    <p className="text-xs text-muted-foreground">Chuva</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-lg flex items-center gap-2">
                                            <Users className="h-5 w-5 text-primary" />
                                            Sobre o Clube
                                        </h3>
                                        <div className="bg-muted/20 p-4 rounded-lg border border-border max-h-60 overflow-y-auto custom-scrollbar">
                                            <p className="text-sm leading-relaxed text-muted-foreground">
                                                {selectedTeam.strDescriptionPT || "Descrição não disponível em português."}
                                            </p>
                                        </div>
                                    </div>

                                    {selectedTeam.strWebsite && (
                                        <div className="pt-2">
                                            <a
                                                href={`https://${selectedTeam.strWebsite}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:text-primary/80 hover:underline text-sm font-medium transition-colors"
                                            >
                                                Visitar site oficial →
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
