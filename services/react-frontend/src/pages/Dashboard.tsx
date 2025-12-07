import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Moon, Sun, ArrowUpDown } from 'lucide-react';
import { weatherService } from '../services/weather';
import { authService } from '../services/auth';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTheme } from '../contexts/ThemeContext';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { TrendIndicator } from '../components/TrendIndicator';
import { DatePicker } from '../components/ui/date-picker';
import { Select } from '../components/ui/select';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getComparativeData } from '../utils/weather-utils';

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();

  // Filtros e ordenação
  const [page] = useState(1);
  // Estados para filtros temporários (valores no input)
  const [tempStartDate, setTempStartDate] = useState<Date | undefined>();
  const [tempEndDate, setTempEndDate] = useState<Date | undefined>();
  // Estados para filtros aplicados (valores usados na query)
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [sortBy, setSortBy] = useState<string>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [exporting, setExporting] = useState(false);

  // Função para aplicar filtros
  const handleApplyFilters = () => {
    console.log('🔍 Aplicando filtros:', { tempStartDate, tempEndDate });
    
    try {
      // Extrair YYYY-MM-DD diretamente da string do input para evitar problemas de timezone
      let adjustedStartDate: Date | undefined = undefined;
      if (tempStartDate) {
        // Obter a string YYYY-MM-DD do input date
        const dateStr = tempStartDate.toISOString().split('T')[0];
        const [year, month, day] = dateStr.split('-').map(Number);
        // Criar data UTC para início do dia (00:00:00)
        adjustedStartDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
      }
      
      // Ajustar data final para fim do dia (23:59:59) em UTC
      let adjustedEndDate: Date | undefined = undefined;
      if (tempEndDate) {
        // Obter a string YYYY-MM-DD do input date
        const dateStr = tempEndDate.toISOString().split('T')[0];
        const [year, month, day] = dateStr.split('-').map(Number);
        // Criar data UTC para fim do dia (23:59:59.999)
        adjustedEndDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
      }
      
      // Validar que data final não seja anterior à data inicial
      if (adjustedStartDate && adjustedEndDate && adjustedEndDate < adjustedStartDate) {
        alert('A data final não pode ser anterior à data inicial.');
        return;
      }
      
      setStartDate(adjustedStartDate);
      setEndDate(adjustedEndDate);
      
      // Invalidar cache para forçar refetch
      queryClient.invalidateQueries({ queryKey: ['weather', 'logs'] });
      
      console.log('✅ Filtros aplicados:', { 
        tempStartDate: tempStartDate?.toISOString(),
        tempEndDate: tempEndDate?.toISOString(),
        startDate: adjustedStartDate?.toISOString(), 
        endDate: adjustedEndDate?.toISOString(),
        startDateLocal: adjustedStartDate?.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
        endDateLocal: adjustedEndDate?.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })
      });
    } catch (error) {
      console.error('❌ Erro ao aplicar filtros:', error);
      alert('Erro ao aplicar filtros. Verifique as datas selecionadas.');
    }
  };

  // Função para limpar filtros
  const handleClearFilters = () => {
    try {
      setTempStartDate(undefined);
      setTempEndDate(undefined);
      setStartDate(undefined);
      setEndDate(undefined);
      // Invalidar cache do React Query para forçar refetch
      queryClient.invalidateQueries({ queryKey: ['weather', 'logs'] });
      console.log('✅ Filtros limpos e cache invalidado');
    } catch (error) {
      console.error('❌ Erro ao limpar filtros:', error);
    }
  };

  const { data: logsData, isLoading: logsLoading, error: logsError } = useQuery({
    queryKey: ['weather', 'logs', page, startDate?.toISOString(), endDate?.toISOString(), sortBy, sortOrder],
    queryFn: () =>
      weatherService.getLogs(
        page,
        50,
        startDate ? startDate.toISOString() : undefined,
        endDate ? endDate.toISOString() : undefined,
        sortBy,
        sortOrder
      ),
    refetchInterval: 30000,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401 || error?.code === 'ECONNABORTED' || error?.code === 'ERR_CANCELED') {
        return false;
      }
      return failureCount < 1;
    },
    retryDelay: 1000,
    enabled: !!authService.getToken(),
  });

  const { data: latest, isLoading: latestLoading, error: latestError } = useQuery({
    queryKey: ['weather', 'latest'],
    queryFn: () => weatherService.getLatest(),
    staleTime: 30000, // Considerar dados frescos por 30 segundos
    gcTime: 60000, // Manter em cache por 1 minuto
    refetchInterval: 30000,
    retry: (failureCount, error: any) => {
      // Não retry se for 401 (não autenticado) ou se foi cancelado
      if (error?.response?.status === 401 || error?.code === 'ECONNABORTED' || error?.code === 'ERR_CANCELED') {
        return false;
      }
      return failureCount < 1;
    },
    retryDelay: 1000,
    // Não refetch se não houver token
    enabled: !!authService.getToken(),
  });

  const { data: stats, error: statsError, isLoading: statsLoading } = useQuery({
    queryKey: ['weather', 'stats'],
    queryFn: () => weatherService.getStats(),
    refetchInterval: 60000,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 401 || error?.code === 'ECONNABORTED' || error?.code === 'ERR_CANCELED') {
        return false;
      }
      return failureCount < 1;
    },
    retryDelay: 1000,
    enabled: !!authService.getToken(),
  });

  const { data: insights, error: insightsError, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    staleTime: 60000, // Considerar dados frescos por 1 minuto
    gcTime: 120000, // Manter em cache por 2 minutos
    queryFn: async () => {
      try {
        const { data } = await api.get('/insights', {
          timeout: 5000, // 5 segundos de timeout (backend deve responder em 2-3s)
        });
        console.log('Insights data received:', data);
        // Garantir que a resposta tenha a estrutura esperada
        if (data) {
          // Se insights não existir mas houver dados, criar estrutura
          if (!data.insights && Array.isArray(data)) {
            return { insights: data, timestamp: new Date().toISOString() };
          }
          // Se insights existir mas não for array, garantir que seja
          if (data.insights && !Array.isArray(data.insights)) {
            data.insights = [data.insights];
          }
          // Se não houver insights mas houver outros dados, criar insights vazio
          if (!data.insights) {
            data.insights = [];
          }
        }
        return data;
      } catch (error: any) {
        // Se for erro de cancelamento ou timeout, não logar como erro crítico
        if (error.code === 'ECONNABORTED' || error.code === 'ERR_CANCELED') {
          console.warn('⚠️ Insights request cancelled or timeout:', error.message);
          return null;
        }
        console.error('Error fetching insights:', error);
        // Se for 401, retornar null e deixar o interceptor tratar
        if (error.response?.status === 401) {
          return null;
        }
        // Se for 500 ou outro erro do servidor, retornar null mas não quebrar
        if (error.response?.status >= 500) {
          console.warn('AI service may be unavailable, will retry later');
          return null;
        }
        return null;
      }
    },
    refetchInterval: 120000, // Refetch a cada 2 minutos
    retry: (failureCount, error: any) => {
      // Não retry se for 401 ou se foi cancelado
      if (error?.response?.status === 401 || error?.code === 'ECONNABORTED' || error?.code === 'ERR_CANCELED') {
        return false;
      }
      return failureCount < 1;
    },
    retryDelay: 1000,
    // Não refetch se não houver token
    enabled: !!authService.getToken(),
  });

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  // Preparar dados para gráficos
  const chartData = (logsData?.data || [])
    .slice()
    .reverse()
    .map((log) => ({
      time: format(new Date(log.timestamp), 'HH:mm', { locale: ptBR }),
      date: format(new Date(log.timestamp), 'dd/MM', { locale: ptBR }),
      temperature: log.temperature_2m,
      humidity: log.relative_humidity_2m,
      wind: log.wind_speed_10m,
      precipitation: log.precipitation,
    }));

  // Calcular dados comparativos
  const comparativeData =
    logsData?.data && logsData.data.length > 0 ? getComparativeData(logsData.data) : null;

  // Fallback: usar o primeiro registro da lista se latest não estiver disponível
  const latestData = latest || (logsData?.data && logsData.data.length > 0 ? logsData.data[0] : null);

  // Função para ordenar coluna
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  // Show errors if any (but don't block rendering)
  if (logsError || latestError || statsError || insightsError) {
    console.error('Dashboard errors:', { logsError, latestError, statsError, insightsError });
  }

  // Debug: Log current state
  console.log('🔍 Dashboard Debug:', {
    hasToken: !!authService.getToken(),
    token: authService.getToken() ? 'Present' : 'Missing',
    latest: latestData ? { 
      temp: latestData.temperature_2m, 
      humidity: latestData.relative_humidity_2m,
      wind: latestData.wind_speed_10m,
      full: latest
    } : null,
    stats: stats ? { total: stats.total, full: stats } : null,
    insights: insights ? { count: insights.insights?.length || 0, full: insights } : null,
    latestLoading,
    statsLoading,
    logsLoading,
    insightsLoading,
    latestError: latestError?.message || latestError?.code,
    statsError: statsError?.message || statsError?.code,
    logsError: logsError?.message || logsError?.code,
    insightsError: insightsError?.message || insightsError?.code,
  });

  // Show loading skeleton only if we have NO data at all and are still loading
  // This allows partial rendering if we have some data
  if ((logsLoading || latestLoading) && !logsData && !latest) {
    return <DashboardSkeleton />;
  }

  return (
    <div className={`min-h-screen bg-gray-900 text-white ${theme === 'light' ? 'light' : 'dark'}`}>
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">🌦️ GDASH - Weather Monitoring</h1>
          <div className="flex gap-4 items-center">
            <button
              onClick={toggleTheme}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
              title="Alternar tema"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => navigate('/explore')}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md transition-colors"
            >
              Explorar
            </button>
            <button
              onClick={() => navigate('/users')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              Usuários
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition-colors"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: 'Total de Registros',
              value: stats?.total || 0,
              format: (v: number) => v.toString(),
            },
            {
              label: 'Temperatura Atual',
              value: latestData?.temperature_2m,
              format: (v: number) => `${v.toFixed(1)}°C`,
              trend: comparativeData
                ? {
                    current: latestData?.temperature_2m || 0,
                    previous: comparativeData.yesterday.temperature,
                  }
                : undefined,
            },
            {
              label: 'Umidade',
              value: latestData?.relative_humidity_2m,
              format: (v: number) => `${v.toFixed(1)}%`,
              trend: comparativeData
                ? {
                    current: latestData?.relative_humidity_2m || 0,
                    previous: comparativeData.yesterday.humidity,
                  }
                : undefined,
            },
            {
              label: 'Velocidade do Vento',
              value: latestData?.wind_speed_10m,
              format: (v: number) => `${v.toFixed(1)} km/h`,
              trend: comparativeData
                ? {
                    current: latestData?.wind_speed_10m || 0,
                    previous: comparativeData.yesterday.wind,
                  }
                : undefined,
            },
          ].map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-gray-800 rounded-lg p-6 shadow-lg"
            >
              <div className="text-sm text-gray-400">{card.label}</div>
              <div className="text-3xl font-bold mt-2">
                {(() => {
                  if (card.label === 'Total de Registros') {
                    return stats?.total !== undefined && stats?.total !== null && stats.total > 0 
                      ? card.format(card.value) 
                      : '--';
                  }
                  // Para temperatura, umidade e vento, verificar se latestData existe e se o valor do card é válido
                  if (latestData && card.value !== undefined && card.value !== null && !isNaN(card.value) && card.value !== 0) {
                    return card.format(card.value);
                  }
                  // Se latestData existe mas o valor é 0, ainda mostrar (pode ser um valor válido)
                  if (latestData && card.value === 0 && card.label !== 'Total de Registros') {
                    return card.format(card.value);
                  }
                  return '--';
                })()}
              </div>
              {card.trend && (
                <div className="mt-2">
                  <TrendIndicator
                    current={card.trend.current}
                    previous={card.trend.previous}
                    format={(v) => (card.label.includes('°C') ? `${v.toFixed(1)}°C` : card.label.includes('%') ? `${v.toFixed(1)}%` : `${v.toFixed(1)} km/h`)}
                    label="vs ontem"
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Análise Comparativa */}
        {comparativeData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gray-800 rounded-lg p-6 shadow-lg mb-8"
          >
            <h2 className="text-xl font-bold mb-4">📊 Análise Comparativa</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Hoje vs Ontem</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Temperatura</span>
                    <TrendIndicator
                      current={comparativeData.today.temperature}
                      previous={comparativeData.yesterday.temperature}
                      format={(v) => `${v.toFixed(1)}°C`}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Umidade</span>
                    <TrendIndicator
                      current={comparativeData.today.humidity}
                      previous={comparativeData.yesterday.humidity}
                      format={(v) => `${v.toFixed(1)}%`}
                    />
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-3">Esta Semana vs Semana Passada</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Temperatura Média</span>
                    <TrendIndicator
                      current={comparativeData.thisWeek.temperature}
                      previous={comparativeData.lastWeek.temperature}
                      format={(v) => `${v.toFixed(1)}°C`}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Umidade Média</span>
                    <TrendIndicator
                      current={comparativeData.thisWeek.humidity}
                      previous={comparativeData.lastWeek.humidity}
                      format={(v) => `${v.toFixed(1)}%`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-gray-800 rounded-lg p-6 shadow-lg mb-8"
        >
          <h2 className="text-xl font-bold mb-4">💡 Insights de IA</h2>
          {insightsLoading && (
            <div className="p-3 rounded bg-gray-700/50 border border-gray-600">
              <div className="text-sm text-gray-400">Carregando insights...</div>
            </div>
          )}
          {insightsError && (
            <div className="p-3 rounded bg-yellow-500/20 border border-yellow-500 mb-2">
              <div className="font-semibold text-yellow-300">Aviso</div>
              <div className="text-sm text-gray-300">
                Não foi possível carregar os insights. Verifique o console para mais detalhes.
              </div>
            </div>
          )}
          {(() => {
            // Generate fallback insights from latestData if API fails
            const generateFallbackInsights = () => {
              if (!latestData) return [];
              const fallbackInsights = [];
              if (latestData.temperature_2m !== undefined && latestData.temperature_2m !== null) {
                if (latestData.temperature_2m > 30) {
                  fallbackInsights.push({
                    type: 'warning',
                    title: 'Alta Temperatura',
                    message: `Temperatura elevada: ${latestData.temperature_2m.toFixed(1)}°C. Condições ideais para geração solar.`,
                  });
                } else if (latestData.temperature_2m < 15) {
                  fallbackInsights.push({
                    type: 'info',
                    title: 'Baixa Temperatura',
                    message: `Temperatura baixa: ${latestData.temperature_2m.toFixed(1)}°C. Cuidado com possíveis geadas.`,
                  });
                } else {
                  fallbackInsights.push({
                    type: 'info',
                    title: 'Temperatura Normal',
                    message: `Temperatura atual: ${latestData.temperature_2m.toFixed(1)}°C. Condições climáticas normais.`,
                  });
                }
              }
              if (latestData.relative_humidity_2m !== undefined && latestData.relative_humidity_2m !== null) {
                if (latestData.relative_humidity_2m > 80) {
                  fallbackInsights.push({
                    type: 'warning',
                    title: 'Alta Umidade',
                    message: `Umidade alta: ${latestData.relative_humidity_2m.toFixed(1)}%. Maior chance de precipitação.`,
                  });
                } else if (latestData.relative_humidity_2m < 30) {
                  fallbackInsights.push({
                    type: 'info',
                    title: 'Baixa Umidade',
                    message: `Umidade baixa: ${latestData.relative_humidity_2m.toFixed(1)}%. Condições secas.`,
                  });
                }
              }
              if (latestData.precipitation !== undefined && latestData.precipitation !== null && latestData.precipitation > 0) {
                fallbackInsights.push({
                  type: 'alert',
                  title: 'Precipitação Detectada',
                  message: `Precipitação: ${latestData.precipitation.toFixed(2)}mm. Impacto na geração solar.`,
                });
              }
              if (latestData.wind_speed_10m !== undefined && latestData.wind_speed_10m !== null && latestData.wind_speed_10m > 20) {
                fallbackInsights.push({
                  type: 'warning',
                  title: 'Vento Forte',
                  message: `Vento forte: ${latestData.wind_speed_10m.toFixed(1)} km/h.`,
                });
              }
              if (fallbackInsights.length === 0 && latestData.temperature_2m !== undefined && latestData.temperature_2m !== null) {
                fallbackInsights.push({
                  type: 'info',
                  title: 'Condições Climáticas',
                  message: `Temperatura: ${latestData.temperature_2m.toFixed(1)}°C, Umidade: ${latestData.relative_humidity_2m?.toFixed(1) || 'N/A'}%, Vento: ${latestData.wind_speed_10m?.toFixed(1) || 'N/A'} km/h.`,
                });
              }
              return fallbackInsights;
            };

            const displayInsights = insights && Array.isArray(insights.insights) && insights.insights.length > 0 
              ? insights.insights 
              : (!insightsLoading && !insightsError && latestData ? generateFallbackInsights() : []);

            if (displayInsights.length > 0) {
              return (
                <div className="space-y-2">
                  {displayInsights.map((insight: any, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`p-3 rounded ${
                        insight.type === 'alert'
                          ? 'bg-red-500/20 border border-red-500'
                          : insight.type === 'warning'
                          ? 'bg-yellow-500/20 border border-yellow-500'
                          : 'bg-blue-500/20 border border-blue-500'
                      }`}
                    >
                      <div className="font-semibold">{insight.title}</div>
                      <div className="text-sm text-gray-300">{insight.message}</div>
                    </motion.div>
                  ))}
                </div>
              );
            }

            return (
              <div className="p-3 rounded bg-gray-700/50 border border-gray-600">
                <div className="text-sm text-gray-400">
                  Nenhum insight disponível no momento. Os insights são gerados automaticamente com base nos dados climáticos coletados.
                </div>
              </div>
            );
          })()}
        </motion.div>

        {/* Latest Data */}
        {latestData && (
          <div className="bg-gray-800 rounded-lg p-6 shadow-lg mb-8">
            <h2 className="text-xl font-bold mb-4">Último Registro</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-gray-400">Data/Hora</div>
                <div className="text-lg font-semibold">
                  {latestData ? format(new Date(latestData.timestamp), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : '--'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Temperatura</div>
                <div className="text-lg font-semibold">{latestData?.temperature_2m?.toFixed(1) || '--'}°C</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Umidade</div>
                <div className="text-lg font-semibold">{latestData?.relative_humidity_2m?.toFixed(1) || '--'}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Precipitação</div>
                <div className="text-lg font-semibold">
                  {latestData?.precipitation !== undefined && latestData?.precipitation !== null
                    ? `${latestData.precipitation.toFixed(2)}mm`
                    : '--'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Temperature Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-gray-800 rounded-lg p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold mb-4">Temperatura ao Longo do Tempo</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="temperature"
                    stroke="#3B82F6"
                    fill="#3B82F6"
                    fillOpacity={0.3}
                    name="Temperatura (°C)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Humidity Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-gray-800 rounded-lg p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold mb-4">Umidade ao Longo do Tempo</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="humidity"
                    stroke="#10B981"
                    strokeWidth={2}
                    name="Umidade (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Wind Speed Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="bg-gray-800 rounded-lg p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold mb-4">Velocidade do Vento</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                  />
                  <Legend />
                  <Bar dataKey="wind" fill="#F59E0B" name="Vento (km/h)" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Precipitation Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="bg-gray-800 rounded-lg p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold mb-4">Precipitação</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="precipitation"
                    stroke="#EF4444"
                    fill="#EF4444"
                    fillOpacity={0.3}
                    name="Precipitação (mm)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        )}

        {/* Logs Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="bg-gray-800 rounded-lg shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Histórico de Dados Climáticos</h2>
              <div className="flex gap-2">
              <button
                type="button"
                disabled={exporting}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={async (e) => {
                  e.preventDefault();
                  const token = authService.getToken();
                  if (!token) {
                    alert('Você precisa estar autenticado para exportar dados.');
                    return;
                  }
                  
                  try {
                    setExporting(true);
                    // Usar a instância api do axios para garantir URL correta
                    const params: any = {};
                    if (startDate && startDate instanceof Date) {
                      params.startDate = startDate.toISOString();
                    }
                    if (endDate && endDate instanceof Date) {
                      params.endDate = endDate.toISOString();
                    }
                    if (sortBy) params.sortBy = sortBy;
                    if (sortOrder) params.sortOrder = sortOrder;
                    
                    console.log('📥 Exportando CSV com parâmetros:', params);
                    
                    const response = await api.get('/weather/logs/export.csv', {
                      params,
                      responseType: 'blob',
                      timeout: 120000, // 2 minutos para exportação
                      headers: {
                        'Authorization': `Bearer ${token}`,
                      },
                    });
                    
                    if (!response.data || response.data.size === 0) {
                      throw new Error('Resposta vazia do servidor');
                    }
                    
                    // Verificar se é realmente um CSV ou um erro JSON
                    const contentType = response.headers['content-type'] || '';
                    if (contentType.includes('application/json')) {
                      // Se for JSON, provavelmente é um erro
                      const text = await response.data.text();
                      const errorData = JSON.parse(text);
                      throw new Error(errorData.message || 'Erro ao exportar CSV');
                    }
                    
                    const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
                    const downloadUrl = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = `weather-export-${new Date().toISOString().split('T')[0]}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(downloadUrl);
                    console.log('✅ CSV exportado com sucesso');
                    alert('CSV exportado com sucesso!');
                    
                  } catch (error: any) {
                    console.error('❌ Erro ao exportar CSV:', error);
                    let errorMessage = 'Erro desconhecido ao exportar CSV';
                    if (error.response?.data) {
                      // Tentar ler o blob como texto se for erro
                      if (error.response.data instanceof Blob) {
                        try {
                          const text = await error.response.data.text();
                          const errorData = JSON.parse(text);
                          errorMessage = errorData.message || errorMessage;
                        } catch {
                          errorMessage = error.message || errorMessage;
                        }
                      } else {
                        errorMessage = error.response.data.message || errorMessage;
                      }
                    } else {
                      errorMessage = error.message || errorMessage;
                    }
                    alert(`Erro ao exportar CSV: ${errorMessage}`);
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                {exporting ? 'Exportando...' : 'Exportar CSV'}
              </button>
              <button
                type="button"
                disabled={exporting}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={async (e) => {
                  e.preventDefault();
                  const token = authService.getToken();
                  if (!token) {
                    alert('Você precisa estar autenticado para exportar dados.');
                    return;
                  }
                  
                  try {
                    setExporting(true);
                    // Usar a instância api do axios para garantir URL correta
                    const params: any = {};
                    if (startDate && startDate instanceof Date) {
                      params.startDate = startDate.toISOString();
                    }
                    if (endDate && endDate instanceof Date) {
                      params.endDate = endDate.toISOString();
                    }
                    if (sortBy) params.sortBy = sortBy;
                    if (sortOrder) params.sortOrder = sortOrder;
                    
                    console.log('📥 Exportando XLSX com parâmetros:', params);
                    
                    const response = await api.get('/weather/logs/export.xlsx', {
                      params,
                      responseType: 'blob',
                      timeout: 120000, // 2 minutos para exportação
                      headers: {
                        'Authorization': `Bearer ${token}`,
                      },
                    });
                    
                    if (!response.data || response.data.size === 0) {
                      throw new Error('Resposta vazia do servidor');
                    }
                    
                    // Verificar se é realmente um XLSX ou um erro JSON
                    const contentType = response.headers['content-type'] || '';
                    if (contentType.includes('application/json')) {
                      // Se for JSON, provavelmente é um erro
                      const text = await response.data.text();
                      const errorData = JSON.parse(text);
                      throw new Error(errorData.message || 'Erro ao exportar XLSX');
                    }
                    
                    const blob = new Blob([response.data], { 
                      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
                    });
                    const downloadUrl = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = `weather-export-${new Date().toISOString().split('T')[0]}.xlsx`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(downloadUrl);
                    console.log('✅ XLSX exportado com sucesso');
                    alert('XLSX exportado com sucesso!');
                  } catch (error: any) {
                    console.error('❌ Erro ao exportar XLSX:', error);
                    let errorMessage = 'Erro desconhecido ao exportar XLSX';
                    if (error.response?.data) {
                      // Tentar ler o blob como texto se for erro
                      if (error.response.data instanceof Blob) {
                        try {
                          const text = await error.response.data.text();
                          const errorData = JSON.parse(text);
                          errorMessage = errorData.message || errorMessage;
                        } catch {
                          errorMessage = error.message || errorMessage;
                        }
                      } else {
                        errorMessage = error.response.data.message || errorMessage;
                      }
                    } else {
                      errorMessage = error.message || errorMessage;
                    }
                    alert(`Erro ao exportar XLSX: ${errorMessage}`);
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                {exporting ? 'Exportando...' : 'Exportar XLSX'}
              </button>
              </div>
            </div>
            {/* Filtros */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Data Inicial</label>
                <DatePicker
                  value={tempStartDate}
                  onChange={setTempStartDate}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Data Final</label>
                <DatePicker
                  value={tempEndDate}
                  onChange={setTempEndDate}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Ordenar por</label>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full"
                >
                  <option value="timestamp">Data/Hora</option>
                  <option value="temperature_2m">Temperatura</option>
                  <option value="relative_humidity_2m">Umidade</option>
                  <option value="wind_speed_10m">Vento</option>
                  <option value="precipitation">Precipitação</option>
                </Select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Ordem</label>
                <Select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="w-full"
                >
                  <option value="desc">Decrescente</option>
                  <option value="asc">Crescente</option>
                </Select>
              </div>
            </div>
            {/* Botões de ação dos filtros */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={handleApplyFilters}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-sm transition-colors"
              >
                Filtrar
              </button>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-md text-sm transition-colors"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                    onClick={() => handleSort('timestamp')}
                  >
                    <div className="flex items-center gap-2">
                      Data/Hora
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                    onClick={() => handleSort('temperature_2m')}
                  >
                    <div className="flex items-center gap-2">
                      Temperatura
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                    onClick={() => handleSort('relative_humidity_2m')}
                  >
                    <div className="flex items-center gap-2">
                      Umidade
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                    onClick={() => handleSort('wind_speed_10m')}
                  >
                    <div className="flex items-center gap-2">
                      Vento
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600"
                    onClick={() => handleSort('precipitation')}
                  >
                    <div className="flex items-center gap-2">
                      Precipitação
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {logsData?.data.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {log.temperature_2m.toFixed(1)}°C
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {log.relative_humidity_2m.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {log.wind_speed_10m.toFixed(1)} km/h
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {log.precipitation !== undefined && log.precipitation !== null
                        ? `${log.precipitation.toFixed(2)}mm`
                        : '0.00mm'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!logsLoading && logsData && logsData.data.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-400">
              {startDate || endDate 
                ? 'Nenhum dado encontrado para os filtros selecionados. Tente ajustar as datas.'
                : 'Nenhum dado disponível ainda. Aguarde a coleta de dados.'}
            </div>
          )}
          {logsLoading && logsData?.data.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-400">
              Carregando dados...
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
