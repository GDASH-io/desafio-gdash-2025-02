import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { WeatherChart } from '@/components/weather/WeatherChart';
import { WeatherTable } from '@/components/weather/WeatherTable';
import { InsightsCard } from '@/components/insights/InsightsCard';
import { weatherService } from '@/services/weather/weather.service';
import { WeatherLog, WeatherInsight } from '@/services/weather/weather.schema';
import { authService } from '@/services/auth/auth.service';
import { toast } from '@/utils/toast';
import {
  Thermometer,
  Droplets,
  Wind,
  Cloud,
  Download,
  LogOut,
  RefreshCw,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function Dashboard() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insights, setInsights] = useState<WeatherInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [logsResponse, insightsResponse] = await Promise.all([
        weatherService.getLogs(page, 10),
        weatherService.getInsights(),
      ]);
      setLogs(logsResponse.data);
      setTotalPages(logsResponse.totalPages);
      setInsights(insightsResponse);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados', 'Não foi possível carregar os dados do clima.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadData();
  }, [navigate, loadData]);

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      const blob = await weatherService.exportCSV();
      weatherService.downloadFile(blob, 'weather_logs.csv');
      toast.success('Exportação concluída', 'Arquivo CSV baixado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
      toast.error('Erro ao exportar', 'Não foi possível exportar o arquivo CSV.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = async () => {
    try {
      setExporting(true);
      const blob = await weatherService.exportXLSX();
      weatherService.downloadFile(blob, 'weather_logs.xlsx');
      toast.success('Exportação concluída', 'Arquivo XLSX baixado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar XLSX:', error);
      toast.error('Erro ao exportar', 'Não foi possível exportar o arquivo XLSX.');
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      toast.info('Logout realizado', 'Você foi desconectado com sucesso.');
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      // Mesmo com erro, redireciona para login
      navigate('/login');
    }
  };

  const getLatestLog = (): WeatherLog | null => {
    return logs.length > 0 ? logs[0] : null;
  };

  const latest = getLatestLog();

  if (loading && logs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">GDash - Dashboard de Clima</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/users')}
            >
              <Users className="h-4 w-4 mr-2" />
              Usuários
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {latest && (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Dados Atuais</h2>
              <p className="text-sm text-muted-foreground">
                Última atualização: {new Date(latest.timestamp).toLocaleString('pt-BR')}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <WeatherCard
                title="Temperatura"
                value={latest.temperature}
                unit="°C"
                icon={Thermometer}
                description={latest.condition || 'N/A'}
              />
              <WeatherCard
                title="Umidade"
                value={latest.humidity}
                unit="%"
                icon={Droplets}
              />
              <WeatherCard
                title="Velocidade do Vento"
                value={latest.windSpeed}
                unit=" km/h"
                icon={Wind}
              />
              <WeatherCard
                title="Chuva"
                value={latest.rain}
                unit=" mm"
                icon={Cloud}
              />
            </div>
          </>
        )}

        {insights && (
          <div className="mb-8">
            <InsightsCard insights={insights} />
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 mb-8">
          {logs.length > 0 && (
            <>
              <WeatherChart
                data={logs}
                dataKey="temperature"
                title="Temperatura ao Longo do Tempo"
                color="#ef4444"
                unit="°C"
              />
              <WeatherChart
                data={logs}
                dataKey="rain"
                title="Probabilidade de Chuva"
                color="#3b82f6"
                unit=" mm"
              />
            </>
          )}
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Registros de Clima</h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={exporting || logs.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportXLSX}
              disabled={exporting || logs.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar XLSX
            </Button>
          </div>
        </div>

        <WeatherTable data={logs} />

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Anterior
            </Button>
            <Badge variant="outline">
              Página {page} de {totalPages}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Próxima
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

