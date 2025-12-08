import { useEffect, useState } from 'react';
import { weatherAPI, aiAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Thermometer, Droplets, Wind, CloudRain, Loader2, AlertTriangle, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

interface WeatherLog {
  _id: string;
  source: string;
  collected_at: string;
  location: {
    lat: number;
    lon: number;
  };
  weather: {
    temperature: number;
    humidity?: number;
    wind_speed?: number;
    condition_code?: number;
    condition_text?: string;
    rain_probability?: number;
  };
  created_at: string;
}

interface Insights {
  avgTemp: number;
  minTemp: number;
  maxTemp: number;
}

export function Dashboard() {
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [latestAiInsight, setLatestAiInsight] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportingCSV, setExportingCSV] = useState(false);
  const [exportingXLSX, setExportingXLSX] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [logsResponse, insightsResponse, aiInsightsResponse] = await Promise.all([
        weatherAPI.getLogs(1, 100),
        weatherAPI.getInsights(),
        aiAPI.getInsights(),
      ]);

      setLogs(logsResponse.data);
      setInsights(insightsResponse.data);
      const aiList = aiInsightsResponse.data?.value || aiInsightsResponse.data || [];
      setLatestAiInsight(aiList.length > 0 ? aiList[0] : null);
    } catch (error) {
      console.error('Error loading weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    setExportingCSV(true);
    try {
      const response = await weatherAPI.exportCSV();
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `weather-export-${Date.now()}.csv`;
      a.click();
    } catch (error) {
      console.error('Error exporting CSV:', error);
    } finally {
      setExportingCSV(false);
    }
  };

  const handleExportXLSX = async () => {
    setExportingXLSX(true);
    try {
      const response = await weatherAPI.exportXLSX();
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `weather-export-${Date.now()}.xlsx`;
      a.click();
    } catch (error) {
      console.error('Error exporting XLSX:', error);
    } finally {
      setExportingXLSX(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const latestLog = logs[0];
  const chartData = logs
    .slice(0, 20)
    .reverse()
    .map(log => ({
      time: format(new Date(log.collected_at), 'HH:mm'),
      temperature: log.weather.temperature,
      humidity: log.weather.humidity || 0,
      rain: log.weather.rain_probability || 0,
    }));

  const getWeatherAlert = () => {
    if (!insights) return null;
    
    if (insights.avgTemp > 30) {
      return {
        type: 'warning',
        message: 'Temperaturas altas detectadas. Mantenha-se hidratado!',
        icon: AlertTriangle,
      };
    }
    
    if (insights.avgTemp < 15) {
      return {
        type: 'info',
        message: 'Tempo frio. Vista-se adequadamente!',
        icon: TrendingUp,
      };
    }
    
    return {
      type: 'success',
      message: 'Condições climáticas agradáveis',
      icon: TrendingUp,
    };
  };

  const alert = getWeatherAlert();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel Meteorológico</h1>
          <p className="text-muted-foreground">
            Dados meteorológicos em tempo real e insights de IA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={exportingCSV}
          >
            {exportingCSV ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Exportar CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportXLSX}
            disabled={exportingXLSX}
          >
            {exportingXLSX ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Exportar XLSX
          </Button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temperatura Atual</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestLog?.weather.temperature?.toFixed(1) || '--'}°C
            </div>
            <p className="text-xs text-muted-foreground">
              {latestLog?.weather.condition_text || 'Sem dados'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Umidade</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestLog?.weather.humidity || '--'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Umidade relativa
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Velocidade do Vento</CardTitle>
            <Wind className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestLog?.weather.wind_speed?.toFixed(1) || '--'} km/h
            </div>
            <p className="text-xs text-muted-foreground">
              Velocidade do vento atual
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Probabilidade de Chuva</CardTitle>
            <CloudRain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestLog?.weather.rain_probability || '--'}%
            </div>
            <p className="text-xs text-muted-foreground">
              Chance of rain
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      {alert && (
        <Card className={alert.type === 'warning' ? 'border-yellow-500' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <alert.icon className="w-5 h-5" />
              Insights de IA
            </CardTitle>
            <CardDescription>{alert.message}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Temperatura Média</p>
                <p className="text-2xl font-bold">{insights?.avgTemp?.toFixed(1)}°C</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Temperatura Mínima</p>
                <p className="text-2xl font-bold">{insights?.minTemp?.toFixed(1)}°C</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Temperatura Máxima</p>
                <p className="text-2xl font-bold">{insights?.maxTemp?.toFixed(1)}°C</p>
              </div>
            </div>
            {latestAiInsight && (
              <div className="mt-4">
                <h3 className="text-sm font-medium">Último insight</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{latestAiInsight.content}</p>
                <div className="mt-2">
                  {/* <Button size="sm" onClick={async () => {
                    try {
                      const resp = await aiAPI.generateInsight();
                      setLatestAiInsight(resp.data);
                    } catch (e) {
                      console.error('Failed to generate insight', e);
                    }
                  }}>Gerar insight</Button> */}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Temperatura ao Longo do Tempo</CardTitle>
            <CardDescription>Últimas 20 leituras</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="temperature" stroke="#3b82f6" name="Temperature (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Umidade e Probabilidade de Chuva</CardTitle>
            <CardDescription>Últimas 20 leituras</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="humidity" fill="#10b981" name="Humidity (%)" />
                <Bar dataKey="rain" fill="#6366f1" name="Rain (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registros Recentes</CardTitle>
          <CardDescription>Últimas entradas de dados meteorológicos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Data/Hora</th>
                  <th className="text-left p-2">Localização</th>
                  <th className="text-left p-2">Condição</th>
                  <th className="text-right p-2">Temperatura</th>
                  <th className="text-right p-2">Umidade</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 10).map((log) => (
                  <tr key={log._id} className="border-b hover:bg-muted/50">
                    <td className="p-2 text-sm">
                      {format(new Date(log.collected_at), 'PPp')}
                    </td>
                    <td className="p-2 text-sm">
                      {log.location.lat.toFixed(2)}, {log.location.lon.toFixed(2)}
                    </td>
                    <td className="p-2 text-sm">{log.weather.condition_text || '-'}</td>
                    <td className="p-2 text-sm text-right">
                      {log.weather.temperature.toFixed(1)}°C
                    </td>
                    <td className="p-2 text-sm text-right">
                      {log.weather.humidity || '-'}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
