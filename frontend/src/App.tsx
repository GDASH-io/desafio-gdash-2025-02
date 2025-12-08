import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    CloudRain,
    Download,
    Droplets,
    Globe2,
    LogOut,
    MapPin,
    RefreshCw,
    Sparkles,
    Sun,
    Thermometer,
    Users2,
    Wind,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "./components/ui/alert";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "./components/ui/card";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { ScrollArea } from "./components/ui/scroll-area";
import { Separator } from "./components/ui/separator";
import { Skeleton } from "./components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "./components/ui/table";

const resolveApiBaseUrl = () => {
    const envBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
    if (envBase && envBase.includes("api:3000")) {
        const { protocol, hostname } = window.location;
        const host = hostname && hostname !== "api" ? hostname : "localhost";
        return `${protocol}//${host}:3000/api`;
    }
    if (envBase) {
        return envBase;
    }
    return `${window.location.origin.replace(/\/$/, "")}/api`;
};

const API_BASE_URL = resolveApiBaseUrl();
const POLL_INTERVAL_MS = 30_000;
const INSIGHTS_WINDOW_HOURS = 48;
const TOKEN_KEY = "gdash_token";
const USER_KEY = "gdash_user";

type WeatherLog = {
    id: string;
    source: string;
    collectedAt: string;
    ingestedAt: string;
    location: {
        city: string;
        country: string;
        lat: number;
        lon: number;
    };
    temperature: {
        value: number;
        feelsLike: number;
        unit: string;
    };
    humidity: number;
    wind: {
        speed: number;
        directionDeg: number;
    };
    pressure: number;
    clouds: number;
    rainProbability: number | null;
    condition: string;
};

type WeatherSummary = {
    periodHours: number;
    sampleCount: number;
    temperature: {
        min: number | null;
        max: number | null;
        average: number | null;
    };
    averageHumidity: number | null;
    averagePressure: number | null;
    latestCondition: string | null;
    latestCity: string | null;
};

type WeatherInsightsResponse = {
    generatedAt: string;
    hoursAnalyzed: number;
    summary: string;
    comfortIndex: number | null;
    aiSummary?: string | null;
    aiModel?: string | null;
    metrics: {
        averageTemperature: number | null;
        averageHumidity: number | null;
    };
    insights: Array<{
        title: string;
        description: string;
        severity: "info" | "warning" | "critical";
    }>;
};

type User = {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
    createdAt?: string;
};

type AuthResponse = {
    accessToken: string;
    user: User;
};

type AuthFetch = (
    path: string,
    options?: RequestInit & { ignoreNotFound?: boolean },
) => Promise<Response>;

type EnergySite = {
    id: string;
    name?: string;
    type?: string;
    sourceDescription?: string;
    city?: string;
    state?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    powerKw?: number;
    updatedAt?: string;
};

type EnergyMeta = {
    page: number;
    limit: number;
    hasMore: boolean;
    nextOffset?: number;
    total?: number;
    missingApiKey?: boolean;
    fallbackUsed?: boolean;
};

const numberFormatter = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
});

const hourFormatter = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
});

function App() {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const stored = localStorage.getItem(USER_KEY);
        return stored ? (JSON.parse(stored) as User) : null;
    });
    const [authError, setAuthError] = useState<string | null>(null);
    const [authLoading, setAuthLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "energy">("dashboard");

    const handleLogout = useCallback(() => {
        setToken(null);
        setCurrentUser(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }, []);

    const authFetch: AuthFetch = useCallback(
        async (path, options = {}) => {
            if (!token) {
                throw new Error("Sessão expirada");
            }
            const { ignoreNotFound, ...requestInit } = options;
            const headers = new Headers(requestInit.headers || {});
            headers.set("Authorization", `Bearer ${token}`);
            if (
                requestInit.body &&
                !(requestInit.body instanceof FormData) &&
                !headers.has("Content-Type")
            ) {
                headers.set("Content-Type", "application/json");
            }
            const response = await fetch(`${API_BASE_URL}${path}`, {
                ...requestInit,
                headers,
            });
            if (!response.ok) {
                if (ignoreNotFound && response.status === 404) {
                    return response;
                }
                if (response.status === 401) {
                    handleLogout();
                }
                const message = await response.text();
                throw new Error(message || "Falha na solicitação");
            }
            return response;
        },
        [token, handleLogout],
    );

    const handleLogin = useCallback(async (email: string, password: string) => {
        setAuthLoading(true);
        setAuthError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Credenciais inválidas");
            }
            const data: AuthResponse = await response.json();
            setToken(data.accessToken);
            setCurrentUser(data.user);
            localStorage.setItem(TOKEN_KEY, data.accessToken);
            localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : "Erro ao autenticar");
        } finally {
            setAuthLoading(false);
        }
    }, []);

    if (!token || !currentUser) {
        return <LoginView loading={authLoading} error={authError} onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border bg-card/30">
                <div className="container flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                            GDASH · energia inteligente
                        </p>
                        <h1 className="text-2xl font-semibold">Painel Operacional</h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant={activeTab === "dashboard" ? "default" : "outline"}
                            onClick={() => setActiveTab("dashboard")}
                        >
                            <Sparkles className="mr-2 h-4 w-4" />
                            Dashboard
                        </Button>
                        <Button
                            variant={activeTab === "users" ? "default" : "outline"}
                            onClick={() => setActiveTab("users")}
                        >
                            <Users2 className="mr-2 h-4 w-4" />
                            Usuários
                        </Button>
                        <Button
                            variant={activeTab === "energy" ? "default" : "outline"}
                            onClick={() => setActiveTab("energy")}
                        >
                            <Sun className="mr-2 h-4 w-4" />
                            Infraestrutura de Energia
                        </Button>
                        <Badge variant="secondary">{currentUser.role.toUpperCase()}</Badge>
                        <Button variant="ghost" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Sair
                        </Button>
                    </div>
                </div>
            </header>
            <main className="container py-10">
                {activeTab === "dashboard" ? (
                    <DashboardView authFetch={authFetch} />
                ) : activeTab === "energy" ? (
                    <EnergyInfrastructureView authFetch={authFetch} />
                ) : (
                    <UsersPanel authFetch={authFetch} currentUser={currentUser} />
                )}
            </main>
        </div>
    );
}

const DashboardView = ({ authFetch }: { authFetch: AuthFetch }) => {
    const [latest, setLatest] = useState<WeatherLog | null>(null);
    const [history, setHistory] = useState<WeatherLog[]>([]);
    const [summary, setSummary] = useState<WeatherSummary | null>(null);
    const [insights, setInsights] = useState<WeatherInsightsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshingIA, setRefreshingIA] = useState(false);

    const loadDashboard = useCallback(async () => {
        try {
            const [latestLogRes, logsRes, summaryRes, insightsRes] = await Promise.all([
                authFetch("/weather/logs/latest", { ignoreNotFound: true }),
                authFetch("/weather/logs?limit=50"),
                authFetch("/weather/stats/summary"),
                authFetch(`/weather/insights?hours=${INSIGHTS_WINDOW_HOURS}`),
            ]);
            const latestLog =
                latestLogRes.status === 404 ? null : ((await latestLogRes.json()) as WeatherLog);
            const logs = (await logsRes.json()) as WeatherLog[];
            const summaryData = (await summaryRes.json()) as WeatherSummary;
            const insightsData = (await insightsRes.json()) as WeatherInsightsResponse;
            setLatest(latestLog);
            setHistory(logs);
            setSummary(summaryData);
            setInsights(insightsData);
            setError(null);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Erro inesperado");
            setLoading(false);
        }
    }, [authFetch]);

    useEffect(() => {
        loadDashboard();
        const interval = setInterval(loadDashboard, POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [loadDashboard]);

    const chartData = useMemo(() => {
        const slice = history.slice(0, 16);
        return [...slice].sort(
            (a, b) => new Date(a.collectedAt).getTime() - new Date(b.collectedAt).getTime(),
        );
    }, [history]);

    const tableData = useMemo(() => history.slice(0, 10), [history]);

    const lastUpdatedLabel = latest
        ? dateTimeFormatter.format(new Date(latest.ingestedAt))
        : "Aguardando coleta...";

    const handleExport = async (format: "csv" | "xlsx") => {
        try {
            const response = await authFetch(`/weather/export.${format}`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `weather-logs.${format}`;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Falha ao exportar arquivo");
        }
    };

    const handleRefreshInsights = useCallback(async () => {
        setRefreshingIA(true);
        try {
            const response = await authFetch(
                `/weather/insights?hours=${INSIGHTS_WINDOW_HOURS}&refresh=true`,
            );
            const data = (await response.json()) as WeatherInsightsResponse;
            setInsights(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Falha ao atualizar insights");
        } finally {
            setRefreshingIA(false);
        }
    }, [authFetch]);

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <div className="flex items-center gap-3">
                        <p className="text-sm uppercase tracking-widest text-muted-foreground">
                            monitoramento climático
                        </p>
                        <Badge variant="outline">Tempo real</Badge>
                    </div>
                    <h2 className="text-3xl font-semibold">Central de Controle do Clima</h2>
                    <p className="text-sm text-muted-foreground">
                        Última atualização: {lastUpdatedLabel}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button variant="outline" onClick={() => handleExport("csv")}>
                        <Download className="h-4 w-4" />
                        CSV
                    </Button>
                    <Button variant="outline" onClick={() => handleExport("xlsx")}>
                        <Download className="h-4 w-4" />
                        XLSX
                    </Button>
                    <Button onClick={loadDashboard}>
                        <RefreshCw className="h-4 w-4" />
                        Atualizar agora
                    </Button>
                    <Button variant="secondary" onClick={handleRefreshInsights} disabled={refreshingIA}>
                        {refreshingIA ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="h-4 w-4" />
                        )}
                        IA agora
                    </Button>
                </div>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <div>
                        <AlertTitle>Falha ao atualizar</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </div>
                </Alert>
            )}

            {loading ? (
                <LoadingState />
            ) : (
                <>
                    <LatestConditions latest={latest} />

                    <section className="grid gap-6 md:grid-cols-3">
                        <MetricCard
                            label="Temperatura média"
                            value={formatMetric(summary?.temperature.average, "°C")}
                            helper={formatRange(summary)}
                            icon={<Thermometer className="h-5 w-5 text-primary" />}
                        />
                        <MetricCard
                            label="Umidade relativa"
                            value={formatMetric(summary?.averageHumidity, "%")}
                            helper={
                                summary?.sampleCount
                                    ? `${summary.sampleCount} leituras nas últimas ${summary.periodHours}h`
                                    : "Nenhuma leitura recente"
                            }
                            icon={<Droplets className="h-5 w-5 text-primary" />}
                        />
                        <MetricCard
                            label="Pressão atmosférica"
                            value={formatMetric(summary?.averagePressure, " hPa")}
                            helper={summary?.latestCity ?? "Sem cidade definida"}
                            icon={<Wind className="h-5 w-5 text-primary" />}
                        />
                    </section>

                    <section className="grid gap-6 lg:grid-cols-3">
                        <TemperatureTrend data={chartData} latest={latest} />
                        <HistoryTable logs={tableData} />
                        <InsightPanel insights={insights} />
                    </section>
                </>
            )}
        </div>
    );
};

const EnergyInfrastructureView = ({ authFetch }: { authFetch: AuthFetch }) => {
    const [sites, setSites] = useState<EnergySite[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const PAGE_SIZE = 12;

    const formatType = useCallback((type?: string, source?: string) => {
        if (source) return source;
        if (type) return type;
        return "Geração elétrica";
    }, []);

    const loadSites = useCallback(
        async (pageToLoad = 1) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: String(pageToLoad),
                    limit: String(PAGE_SIZE),
                });
                const res = await authFetch(`/energy/sites?${params.toString()}`);
                const payload = (await res.json()) as { data: EnergySite[]; meta: EnergyMeta };
                setSites(payload.data);
                setPage(payload.meta?.page ?? pageToLoad);
                setHasMore(payload.meta?.hasMore ?? payload.data.length === PAGE_SIZE);
                setError(null);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Erro ao carregar instalações de energia",
                );
            } finally {
                setLoading(false);
            }
        },
        [authFetch],
    );

    useEffect(() => {
        loadSites(1);
    }, [loadSites]);

    const formatCoords = (lat?: number, lon?: number) =>
        lat !== undefined && lon !== undefined
            ? `${lat.toFixed(3)}, ${lon.toFixed(3)}`
            : "Coordenadas indisponíveis";

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-sm uppercase tracking-widest text-muted-foreground">
                        mapeamento de infraestrutura
                    </p>
                    <h2 className="text-3xl font-semibold">Explorar usinas e instalações</h2>
                    <p className="text-sm text-muted-foreground">
                        Dados públicos da ANEEL (GD e SIGA). Paginação direta via CKAN DataStore.
                    </p>
                </div>
                <Badge variant="outline">ANEEL DataStore</Badge>
            </div>
            {error && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Erro</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Globe2 className="h-4 w-4 text-primary" />
                        Infraestrutura de Energia
                    </CardTitle>
                    <CardDescription>
                        Lista paginada de usinas, subestações e empreendimentos de geração direta da ANEEL.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Fonte: ANEEL SIGA usinas/empreendimentos outorgados (razão social/titular; “Titular mascarado” quando a ANEEL oculta o nome). Destaque para tipo de geração e potência. Paginação direta do CKAN.
                        </p>
                        <Button className="w-32" onClick={() => loadSites(1)} disabled={loading}>
                            {loading ? "Carregando..." : "Atualizar"}
                        </Button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {loading
                            ? Array.from({ length: PAGE_SIZE / 3 }, (_, idx) => (
                                  <Skeleton key={idx} className="h-32 rounded-2xl" />
                              ))
                            : sites.map((site) => (
                                  <div
                                      key={site.id}
                                      className="flex h-full flex-col justify-between rounded-2xl border border-border/70 bg-card/60 p-4 shadow-sm"
                                  >
                                      <div className="flex items-start justify-between gap-3">
                                          <div className="space-y-1">
                                              <div className="flex items-center gap-2">
                                                  <Sun className="h-4 w-4 text-primary" />
                                                  <p className="text-lg font-semibold">
                                                      {site.name || "Instalação de energia"}
                                                  </p>
                                              </div>
                                              <p className="text-sm text-muted-foreground">
                                                  {formatType(site.type, site.sourceDescription)}
                                              </p>
                                          </div>
                                          <Badge variant="secondary">
                                              {site.state ?? "BR"}
                                          </Badge>
                                      </div>
                                      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                                          <div className="text-base font-semibold text-foreground">
                                                  {site.name === "***" ? "Titular mascarado" : site.name || "Titular/empreendimento não informado"}
                                          </div>
                                          <div className="text-xs">
                                              Tipo de geração: {formatType(site.type, site.sourceDescription)}
                                          </div>
                                          {site.powerKw !== undefined && (
                                              <div className="text-xs font-medium text-foreground">
                                                  Potência: {numberFormatter.format(site.powerKw)} kW
                                              </div>
                                          )}
                                          <div className="flex items-center gap-2">
                                              <MapPin className="h-4 w-4" />
                                              <span>
                                                  {site.city ?? "Localidade desconhecida"} · {site.state ?? "—"}
                                              </span>
                                          </div>
                                          <div className="text-xs">
                                              Coordenadas: {formatCoords(site.latitude, site.longitude)}
                                          </div>
                                          {site.updatedAt && (
                                              <div className="text-xs">
                                                  Atualizado: {site.updatedAt}
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              ))}
                    </div>
                    {!loading && !sites.length && (
                        <p className="text-sm text-muted-foreground">
                            Nenhuma instalação encontrada agora. Tente atualizar para consultar novamente.
                        </p>
                    )}
                </CardContent>
                <CardFooter className="flex items-center justify-between">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1 || loading}
                            onClick={() => loadSites(page - 1)}
                        >
                            Anterior
                        </Button>
                    <span className="text-sm text-muted-foreground">Página {page}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!hasMore || loading}
                            onClick={() => loadSites(page + 1)}
                        >
                            Próxima
                        </Button>
                </CardFooter>
            </Card>
        </div>
    );
};

const UsersPanel = ({
    authFetch,
    currentUser,
}: {
    authFetch: AuthFetch;
    currentUser: User;
}) => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [createForm, setCreateForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "user",
    });
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        role: "user",
        password: "",
    });

    const fetchUsers = useCallback(async () => {
        try {
            const response = await authFetch("/users");
            const data = (await response.json()) as User[];
            setUsers(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao carregar usuários");
        } finally {
            setLoading(false);
        }
    }, [authFetch]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleCreateUser = async () => {
        try {
            await authFetch("/users", {
                method: "POST",
                body: JSON.stringify(createForm),
            });
            setCreateForm({ name: "", email: "", password: "", role: "user" });
            fetchUsers();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao criar usuário");
        }
    };

    const handleUpdateUser = async () => {
        if (!editingUser) return;
        try {
            const payload: Record<string, string> = {
                name: editForm.name,
                email: editForm.email,
                role: editForm.role,
            };
            if (editForm.password) {
                payload.password = editForm.password;
            }
            await authFetch(`/users/${editingUser.id}`, {
                method: "PATCH",
                body: JSON.stringify(payload),
            });
            setEditingUser(null);
            setEditForm({ name: "", email: "", role: "user", password: "" });
            fetchUsers();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao atualizar usuário");
        }
    };

    const handleSelectEdit = (user: User) => {
        setEditingUser(user);
        setEditForm({ name: user.name, email: user.email, role: user.role, password: "" });
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm("Deseja realmente remover este usuário?")) return;
        try {
            await authFetch(`/users/${userId}`, { method: "DELETE" });
            if (editingUser?.id === userId) {
                setEditingUser(null);
            }
            fetchUsers();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao remover usuário");
        }
    };

    return (
        <div className="grid gap-6 lg:grid-cols-2">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Usuários cadastrados</CardTitle>
                    <CardDescription>
                        Gerencie os acessos ao console administrativo. Logado como {currentUser.email}.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    {loading ? (
                        <Skeleton className="h-40 w-full" />
                    ) : (
                        <ScrollArea className="h-80">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nome</TableHead>
                                        <TableHead>E-mail</TableHead>
                                        <TableHead>Perfil</TableHead>
                                        <TableHead>Desde</TableHead>
                                        <TableHead>Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((user) => (
                                        <TableRow key={user.id}>
                                            <TableCell>{user.name}</TableCell>
                                            <TableCell>{user.email}</TableCell>
                                            <TableCell>
                                                <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {user.createdAt
                                                    ? dateTimeFormatter.format(new Date(user.createdAt))
                                                    : "—"}
                                            </TableCell>
                                            <TableCell className="space-x-2">
                                                <Button size="sm" variant="outline" onClick={() => handleSelectEdit(user)}>
                                                    Editar
                                                </Button>
                                                {user.id !== currentUser.id && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDeleteUser(user.id)}
                                                    >
                                                        Remover
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Novo usuário</CardTitle>
                    <CardDescription>Crie rapidamente um acesso para colaboradores.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome</Label>
                        <Input
                            id="name"
                            value={createForm.name}
                            onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                            id="email"
                            type="email"
                            value={createForm.email}
                            onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Senha provisória</Label>
                        <Input
                            id="password"
                            type="password"
                            value={createForm.password}
                            onChange={(e) => setCreateForm((prev) => ({ ...prev, password: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="role">Perfil</Label>
                        <select
                            id="role"
                            className="h-11 w-full rounded-2xl border border-input bg-transparent px-4 text-sm"
                            value={createForm.role}
                            onChange={(e) => setCreateForm((prev) => ({ ...prev, role: e.target.value }))}
                        >
                            <option value="user">Usuário</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleCreateUser}>
                        Criar usuário
                    </Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Editar usuário</CardTitle>
                    <CardDescription>
                        Selecione um usuário na tabela para preencher os campos abaixo.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {editingUser ? (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Nome</Label>
                                <Input
                                    id="edit-name"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-email">E-mail</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={editForm.email}
                                    onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-password">Nova senha (opcional)</Label>
                                <Input
                                    id="edit-password"
                                    type="password"
                                    value={editForm.password}
                                    onChange={(e) => setEditForm((prev) => ({ ...prev, password: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-role">Perfil</Label>
                                <select
                                    id="edit-role"
                                    className="h-11 w-full rounded-2xl border border-input bg-transparent px-4 text-sm"
                                    value={editForm.role}
                                    onChange={(e) => setEditForm((prev) => ({ ...prev, role: e.target.value }))}
                                >
                                    <option value="user">Usuário</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Escolha um usuário na listagem para habilitar a edição.
                        </p>
                    )}
                </CardContent>
                <CardFooter className="flex gap-3">
                    <Button className="flex-1" onClick={handleUpdateUser} disabled={!editingUser}>
                        Salvar alterações
                    </Button>
                    <Button
                        variant="ghost"
                        className="flex-1"
                        onClick={() => setEditingUser(null)}
                        disabled={!editingUser}
                    >
                        Cancelar
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
};

const LoginView = ({
    loading,
    error,
    onLogin,
}: {
    loading: boolean;
    error: string | null;
    onLogin: (email: string, password: string) => Promise<void>;
}) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        onLogin(email, password);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <Card className="w-full max-w-md bg-card/60 backdrop-blur">
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-semibold">Entrar no GDASH</CardTitle>
                    <CardDescription>Use suas credenciais para acessar o painel.</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="login-email">E-mail</Label>
                            <Input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="login-password">Senha</Label>
                            <Input
                                id="login-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" type="submit" disabled={loading}>
                            {loading ? "Autenticando..." : "Entrar"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

const LatestConditions = ({ latest }: { latest: WeatherLog | null }) => {
    if (!latest) {
        return (
            <Card className="border-dashed bg-card/40">
                <CardHeader>
                    <CardTitle>Sem leituras ainda</CardTitle>
                    <CardDescription>
                        Assim que o coletor terminar o primeiro ciclo, os dados aparecem aqui em tempo real.
                    </CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="bg-gradient-to-br from-primary/20 via-card to-background">
            <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <CardTitle className="text-5xl font-semibold">
                        {latest.temperature.value.toFixed(1)}°{latest.temperature.unit}
                    </CardTitle>
                    <CardDescription className="text-lg capitalize text-muted-foreground">
                        {capitalize(latest.condition)} · {latest.location.city}, {latest.location.country}
                    </CardDescription>
                </div>
                <Badge className="text-sm capitalize">
                    <CloudRain className="mr-1 h-4 w-4" />
                    Ventos de {directionFromDeg(latest.wind.directionDeg)}
                </Badge>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <DetailStat
                    label="Sensação"
                    value={`${latest.temperature.feelsLike.toFixed(1)}°${latest.temperature.unit}`}
                />
                <DetailStat label="Humidade" value={`${latest.humidity}%`} />
                <DetailStat label="Vento" value={`${latest.wind.speed.toFixed(1)} m/s`} />
                <DetailStat label="Pressão" value={`${latest.pressure} hPa`} />
            </CardContent>
            <CardFooter className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <span>
                    Coletado em {dateTimeFormatter.format(new Date(latest.collectedAt))}
                </span>
                {latest.rainProbability !== null && (
                    <span>Probabilidade de chuva: {(latest.rainProbability * 100).toFixed(0)}%</span>
                )}
            </CardFooter>
        </Card>
    );
};

const DetailStat = ({ label, value }: { label: string; value: string }) => (
    <div className="rounded-2xl border border-border/60 bg-black/10 p-4">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold text-foreground">{value}</p>
    </div>
);

const MetricCard = ({
    label,
    value,
    helper,
    icon,
}: {
    label: string;
    value: string;
    helper?: string;
    icon: ReactNode;
}) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                {label}
            </CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <p className="text-3xl font-semibold">{value}</p>
            <p className="text-sm text-muted-foreground">{helper}</p>
        </CardContent>
    </Card>
);

const TemperatureTrend = ({
    data,
    latest,
}: {
    data: WeatherLog[];
    latest: WeatherLog | null;
}) => {
    const chartPoints = data.map((log) => ({
        name: hourFormatter.format(new Date(log.collectedAt)),
        temp: log.temperature.value,
        collectedAt: log.collectedAt,
    }));

    if (!data.length) {
        return (
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Tendência de temperatura</CardTitle>
                    <CardDescription>Ainda não há leituras suficientes para montar o gráfico.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                    <CardTitle>Tendência de temperatura</CardTitle>
                    <CardDescription>Últimas {data.length} medições registradas</CardDescription>
                </div>
                {latest && (
                    <Badge variant="secondary">
                        Atual: {latest.temperature.value.toFixed(1)}°{latest.temperature.unit}
                    </Badge>
                )}
            </CardHeader>
            <CardContent>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartPoints} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
                            <defs>
                                <linearGradient id="tempArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" className="text-muted-foreground" opacity={0.2} />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={12}
                                className="text-xs text-muted-foreground"
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                width={50}
                                className="text-xs text-muted-foreground"
                                tickFormatter={(value) => `${value.toFixed(0)}°`}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const point = payload[0].payload as (typeof chartPoints)[number];
                                    return (
                                        <div className="rounded-lg border border-border bg-card/90 px-3 py-2 text-sm shadow">
                                            <p className="font-semibold">
                                                {dateTimeFormatter.format(new Date(point.collectedAt))}
                                            </p>
                                            <p className="text-muted-foreground">
                                                Temperatura: {point.temp.toFixed(1)}°C
                                            </p>
                                        </div>
                                    );
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="temp"
                                stroke="hsl(var(--primary))"
                                strokeWidth={2}
                                fill="url(#tempArea)"
                                name="Temperatura"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};

const HistoryTable = ({ logs }: { logs: WeatherLog[] }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Últimos apontamentos</CardTitle>
                <CardDescription>
                    {logs.length ? `${logs.length} registros recentes` : "Nenhuma leitura disponível"}
                </CardDescription>
            </div>
        </CardHeader>
        <CardContent>
            {logs.length ? (
                <ScrollArea className="h-80">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Horário</TableHead>
                                <TableHead>Cidade</TableHead>
                                <TableHead>Temp.</TableHead>
                                <TableHead>Humidade</TableHead>
                                <TableHead>Vento</TableHead>
                                <TableHead>Condição</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell>{hourFormatter.format(new Date(log.collectedAt))}</TableCell>
                                    <TableCell>
                                        {log.location.city}, {log.location.country}
                                    </TableCell>
                                    <TableCell className="font-semibold text-foreground">
                                        {log.temperature.value.toFixed(1)}°{log.temperature.unit}
                                    </TableCell>
                                    <TableCell>{log.humidity}%</TableCell>
                                    <TableCell>
                                        {log.wind.speed.toFixed(1)} m/s · {directionFromDeg(log.wind.directionDeg)}
                                    </TableCell>
                                    <TableCell className="capitalize">{capitalize(log.condition)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
            ) : (
                <p className="text-sm text-muted-foreground">Nenhuma leitura disponível ainda.</p>
            )}
        </CardContent>
    </Card>
);

const InsightPanel = ({ insights }: { insights: WeatherInsightsResponse | null }) => (
    <Card>
        <CardHeader>
            <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <CardTitle>Insights de IA</CardTitle>
            </div>
            <CardDescription>
                {insights
                    ? `Analisados ${insights.hoursAnalyzed}h · ${dateTimeFormatter.format(new Date(insights.generatedAt))}`
                    : "Sem dados suficientes para gerar recomendações."}
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {insights ? (
                <>
                    {(insights.aiSummary ?? insights.summary) && (
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                {insights.aiSummary ? (
                                    <>
                                        <Badge variant="outline">IA</Badge>
                                        {insights.aiModel && <span>{insights.aiModel}</span>}
                                    </>
                                ) : (
                                    <span>Resumo heurístico</span>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {insights.aiSummary ?? insights.summary}
                            </p>
                        </div>
                    )}
                    <Separator />
                    <div className="flex flex-wrap gap-3 text-sm">
                        <Badge variant="secondary">
                            Temp. média: {formatMetric(insights.metrics.averageTemperature, "°C")}
                        </Badge>
                        <Badge variant="secondary">
                            Umidade média: {formatMetric(insights.metrics.averageHumidity, "%")}
                        </Badge>
                        <Badge variant="secondary">
                            Índice de conforto: {formatMetric(insights.comfortIndex, "/100")}
                        </Badge>
                    </div>
                    <div className="space-y-3">
                        {insights.insights.map((insight) => (
                            <div
                                key={insight.title}
                                className="rounded-2xl border border-border/80 bg-muted/20 p-4"
                            >
                                <p className="text-sm font-semibold">
                                    {insight.title}{" "}
                                    <Badge
                                        variant={insight.severity === "info" ? "secondary" : "default"}
                                        className={
                                            insight.severity === "critical"
                                                ? "bg-destructive text-destructive-foreground"
                                                : undefined
                                        }
                                    >
                                        {insight.severity === "info"
                                            ? "Informação"
                                            : insight.severity === "warning"
                                                ? "Alerta"
                                                : "Crítico"}
                                    </Badge>
                                </p>
                                <p className="text-sm text-muted-foreground">{insight.description}</p>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <p className="text-sm text-muted-foreground">
                    Aguarde novas leituras para que possamos gerar recomendações inteligentes.
                </p>
            )}
        </CardContent>
    </Card>
);

const LoadingState = () => (
    <section className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-48" />
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-16" />
                ))}
            </CardContent>
        </Card>
        <Card className="min-h-[260px]">
            <CardHeader>
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent className="space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-10" />
                ))}
            </CardContent>
        </Card>
    </section>
);

const formatMetric = (value?: number | null, suffix = "") =>
    value === undefined || value === null ? "—" : `${numberFormatter.format(value)}${suffix}`;

const formatRange = (summary: WeatherSummary | null) => {
    if (!summary?.temperature) {
        return "Sem dados suficientes";
    }
    const { min, max } = summary.temperature;
    if (min === null && max === null) {
        return "Sem dados suficientes";
    }
    return `Min ${formatMetric(min, "°C")} · Máx ${formatMetric(max, "°C")}`;
};

const directionFromDeg = (deg: number) => {
    const directions = [
        "Norte",
        "Nordeste",
        "Leste",
        "Sudeste",
        "Sul",
        "Sudoeste",
        "Oeste",
        "Noroeste",
    ];
    const index = Math.round(deg / 45) % directions.length;
    return directions[index];
};

const capitalize = (text: string) => text.replace(/\b\w/g, (char) => char.toUpperCase());

export default App;
