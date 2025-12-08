import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { weatherService } from '@/services/weather.service';
import { toast } from 'sonner';
import { formatApiError } from '@/utils/errorHandler';

export const weatherKeys = {
  all: ['weather'] as const,
  logs: (limit?: number) => [...weatherKeys.all, 'logs', limit] as const,
  logsPaginated: (page: number, limit: number) => [...weatherKeys.all, 'logs', 'paginated', page, limit] as const,
  latest: () => [...weatherKeys.all, 'latest'] as const,
  insights: () => [...weatherKeys.all, 'insights'] as const,
};

export function useWeatherLogs(limit: number = 200) {
  return useQuery({
    queryKey: weatherKeys.logs(limit),
    queryFn: () => weatherService.getLogs(limit),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useWeatherLogsPaginated(page: number = 1, limit: number = 10) {
  return useQuery({
    queryKey: weatherKeys.logsPaginated(page, limit),
    queryFn: () => weatherService.getLogsPaginated(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutos
    placeholderData: (previousData) => previousData,
  });
}

export function useLatestWeather() {
  return useQuery({
    queryKey: weatherKeys.latest(),
    queryFn: () => weatherService.getLatest(),
    staleTime: 2 * 60 * 1000, // 2 minutos
    refetchInterval: 5 * 60 * 1000,
  });
}

export function useWeatherInsights() {
  return useQuery({
    queryKey: weatherKeys.insights(),
    queryFn: () => weatherService.getInsights(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useWeatherDashboard() {
  const latest = useLatestWeather();
  const logs = useWeatherLogs(200);
  const insights = useWeatherInsights();

  return {
    latest,
    logs,
    insights,
    isLoading: latest.isLoading || logs.isLoading || insights.isLoading,
    isError: latest.isError || logs.isError || insights.isError,
    error: latest.error || logs.error || insights.error,
  };
}

export function useExportCSV() {
  return useMutation({
    mutationFn: () => weatherService.exportCSV(),
    onSuccess: () => {
      toast.success('CSV exportado!', {
        description: 'O arquivo foi baixado com sucesso.',
      });
    },
    onError: (error) => {
      toast.error('Erro ao exportar CSV', {
        description: formatApiError(error),
      });
    },
  });
}

export function useExportXLSX() {
  return useMutation({
    mutationFn: () => weatherService.exportXLSX(),
    onSuccess: () => {
      toast.success('Excel exportado!', {
        description: 'O arquivo foi baixado com sucesso.',
      });
    },
    onError: (error) => {
      toast.error('Erro ao exportar Excel', {
        description: formatApiError(error),
      });
    },
  });
}

export function useRefreshWeather() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: weatherKeys.all });
  };
}