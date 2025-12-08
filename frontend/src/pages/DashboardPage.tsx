import { useState, useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Cloud } from 'lucide-react';
import { LoadingState, ErrorState, EmptyState } from '@/components/shared';
import { WeatherTrendIcon } from '@/components/weather/WeatherTrendIcon';
import { OverviewTab, ChartsTab, HistoryTab, InsightsTab } from '@/components/weather/tabs';
import { useWeatherDashboard, useExportCSV, useExportXLSX } from '@/hooks/useWeatherQueries';
import { filterWeatherLogs } from '@/helpers';
import type { WeatherFilters } from '@/types';

type TabValue = 'overview' | 'charts' | 'history' | 'insights';

export default function WeatherDashboard() {
  const [activeTab, setActiveTab] = useState<TabValue>('overview');
  const [filters, setFilters] = useState<WeatherFilters>({
    timeRange: 'all',
    sortBy: 'newest',
    weatherCondition: 'all',
  });

  const { latest, logs, insights, isLoading, isError, error } = useWeatherDashboard();
  const exportCSV = useExportCSV();
  const exportXLSX = useExportXLSX();

  const filteredLogs = useMemo(() => {
    if (!logs.data) return [];
    return filterWeatherLogs(logs.data, filters);
  }, [logs.data, filters]);

  const handleExport = async (type: 'csv' | 'xlsx') => {
    try {
      if (type === 'csv') {
        await exportCSV.mutateAsync();
      } else {
        await exportXLSX.mutateAsync();
      }
    } catch (err) {
      console.error(`Error exporting ${type.toUpperCase()}:`, err);
      alert(`Erro ao exportar ${type.toUpperCase()}`);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      timeRange: 'all',
      sortBy: 'newest',
      weatherCondition: 'all',
    });
  };

  if (isLoading) {
    return <LoadingState message="Carregando dados climáticos..." />;
  }

  if (isError) {
    return (
      <ErrorState 
        title="Erro ao Carregar Dados"
        message={error instanceof Error ? error.message : 'Erro desconhecido'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!latest.data) {
    return (
      <EmptyState 
        icon={Cloud}
        title="Nenhum Dado Disponível"
        message="Aguardando primeira coleta de dados..."
      />
    );
  }

  const latestWeather = latest.data;
  const weatherInsights = insights.data;

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)} className="mb-6">
      <TabsList className="grid grid-cols-4 w-full max-w-2xl">
        <TabsTrigger value="overview">Atual</TabsTrigger>
        <TabsTrigger value="charts">Gráficos</TabsTrigger>
        <TabsTrigger value="history">Histórico</TabsTrigger>
        <TabsTrigger value="insights">Insights</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-6">
        <OverviewTab
          latestWeather={latestWeather}
          weatherInsights={weatherInsights || null}
          trendIcon={<WeatherTrendIcon latest={latestWeather} insights={weatherInsights || null} />}
          onExportCSV={() => handleExport('csv')}
          onExportXLSX={() => handleExport('xlsx')}
          isExporting={exportCSV.isPending || exportXLSX.isPending}
        />
      </TabsContent>

      <TabsContent value="charts" className="mt-6">
        <ChartsTab
          filteredLogs={filteredLogs}
          filters={filters}
          onFilterChange={setFilters}
          onResetFilters={handleResetFilters}
        />
      </TabsContent>

      <TabsContent value="history" className="mt-6">
        <HistoryTab
          filters={filters}
          onFilterChange={setFilters}
          onResetFilters={handleResetFilters}
        />
      </TabsContent>

      <TabsContent value="insights" className="mt-6">
        <InsightsTab weatherInsights={weatherInsights || null} />
      </TabsContent>
    </Tabs>
  );
}
