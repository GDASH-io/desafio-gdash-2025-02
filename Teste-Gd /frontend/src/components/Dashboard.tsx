import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { weatherApi, WeatherLog, Insights } from '@/services/api';
import {
  CloudRain,
  Thermometer,
  Wind,
  Droplets,
  TrendingUp,
  AlertCircle,
  Download,
} from 'lucide-react';

export default function Dashboard() {
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsData, insightsData] = await Promise.all([
        weatherApi.getLogs(),
        weatherApi.getInsights(),
      ]);
      setLogs(Array.isArray(logsData) ? logsData : []);
      setInsights(insightsData);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  };

  const latestLog = logs[logs.length - 1];

  const chartData = (Array.isArray(logs) ? logs : []).slice(-10).map((log) => ({
    time: new Date(log.createdAt).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    temperature: log.temperature,
    rain: log.rain,
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-xl font-medium text-primary animate-pulse">
          Carregando dados climáticos...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full shadow-lg border-destructive/50">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Ops! Algo deu errado
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={fetchData} className="w-full">
              Tentar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8 text-foreground">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            Dashboard de Clima
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Monitoramento em tempo real com análise inteligente
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="bg-card border-border shadow-md hover:shadow-lg transition-all hover:border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                <Thermometer className="h-4 w-4 text-orange-500" />
                Temperatura
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{latestLog?.temperature?.toFixed(1) || '--'}°C</div>
              <p className="text-xs text-muted-foreground mt-1">Atual</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-md hover:shadow-lg transition-all hover:border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                <CloudRain className="h-4 w-4 text-blue-500" />
                Chuva
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{latestLog?.rain?.toFixed(1) || '--'} mm</div>
              <p className="text-xs text-muted-foreground mt-1">Precipitação</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-md hover:shadow-lg transition-all hover:border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                <Wind className="h-4 w-4 text-emerald-500" />
                Vento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{latestLog?.windSpeed?.toFixed(1) || '--'} km/h</div>
              <p className="text-xs text-muted-foreground mt-1">Atual</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-md hover:shadow-lg transition-all hover:border-primary/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                <Droplets className="h-4 w-4 text-purple-500" />
                Sensação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{latestLog?.apparentTemperature?.toFixed(1) || '--'}°C</div>
              <p className="text-xs text-muted-foreground mt-1">Térmica</p>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        {insights && (insights as any).averageTemperature !== undefined ? (
          <Card className="bg-gradient-to-r from-primary/20 to-purple-900/20 border-primary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-primary">
                <TrendingUp className="h-5 w-5" />
                Insights Inteligentes
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Análise automática com base nos últimos dados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-background/50 rounded-xl p-4 backdrop-blur-sm border border-border">
                  <div className="text-sm text-muted-foreground">Média de Temp.</div>
                  <div className="text-2xl font-bold text-foreground">{insights.averageTemperature?.toFixed(1)}°C</div>
                </div>
                <div className="bg-background/50 rounded-xl p-4 backdrop-blur-sm border border-border">
                  <div className="text-sm text-muted-foreground">Chuva Total</div>
                  <div className="text-2xl font-bold text-foreground">{insights.totalRain?.toFixed(1)} mm</div>
                </div>
                <div className="bg-background/50 rounded-xl p-4 backdrop-blur-sm border border-border">
                  <div className="text-sm text-muted-foreground">Registros</div>
                  <div className="text-2xl font-bold text-foreground">{insights.totalLogs}</div>
                </div>
              </div>
              <div className="bg-background/50 rounded-xl p-4 backdrop-blur-sm border border-border">
                <div className="text-sm text-muted-foreground mb-2">Resumo</div>
                <div className="text-base font-medium text-foreground">{insights.analysis}</div>
                <div className="text-sm text-muted-foreground mt-2">{insights.recommendation}</div>
              </div>
            </CardContent>
          </Card>
        ) : (
          insights && (
            <Card className="bg-card border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-muted-foreground">Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{(insights as any).message || 'Sem dados suficientes para análise.'}</p>
              </CardContent>
            </Card>
          )
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-sm border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Temperatura</CardTitle>
              <CardDescription className="text-muted-foreground">Últimas 10 leituras</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} stroke="hsl(var(--border))" />
                    <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} stroke="hsl(var(--border))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 4, fill: 'hsl(var(--primary))' }}
                      activeDot={{ r: 6, stroke: 'hsl(var(--primary))' }}
                      name="Temperatura (°C)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Precipitação</CardTitle>
              <CardDescription className="text-muted-foreground">Últimas 10 leituras</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} stroke="hsl(var(--border))" />
                    <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} stroke="hsl(var(--border))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="rain" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Chuva (mm)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>


        <Card className="shadow-sm border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Exportar Dados</CardTitle>
            <CardDescription className="text-muted-foreground">Baixe em formato CSV ou Excel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => weatherApi.exportCsv()}
                className="flex items-center gap-2 px-4 py-2"
              >
                <Download className="h-4 w-4" />
                CSV
              </Button>
              <Button
                onClick={() => weatherApi.exportXlsx()}
                variant="secondary"
                className="flex items-center gap-2 px-4 py-2"
              >
                <Download className="h-4 w-4" />
                XLSX
              </Button>
            </div>
          </CardContent>
        </Card>

        {/*data table*/}
        <Card className="shadow-sm border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Registros Recentes</CardTitle>
            <CardDescription className="text-muted-foreground">Histórico das últimas leituras</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="border-border hover:bg-muted/50">
                    <TableHead className="w-[180px] text-muted-foreground">Data/Hora</TableHead>
                    <TableHead className="text-muted-foreground">Temperatura</TableHead>
                    <TableHead className="text-muted-foreground">Chuva</TableHead>
                    <TableHead className="text-right text-muted-foreground">Fonte</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(Array.isArray(logs) ? logs : [])
                    .slice(-10)
                    .reverse()
                    .map((log) => (
                      <TableRow key={log._id} className="border-border hover:bg-muted/50">
                        <TableCell className="text-foreground">{new Date(log.createdAt).toLocaleString('pt-BR')}</TableCell>
                        <TableCell className="text-foreground">{log.temperature.toFixed(1)}°C</TableCell>
                        <TableCell className="text-foreground">{log.rain.toFixed(1)} mm</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {log.source}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}