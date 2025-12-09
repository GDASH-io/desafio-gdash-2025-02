import { useState } from 'react';
import { weatherInsightsAPI } from '@/api/weatherInsights';

const useWeatherInsights = () => {
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInsights = async (days: number = 3) => {
    setLoading(true);
    setError(null);
    try {
      const data = await weatherInsightsAPI().getInsights(days);
      setInsights(data);
      return { success: true, data };
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar insights');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const refreshInsights = async (days: number = 3) => {
    setRefreshing(true);
    const result = await fetchInsights(days);
    setRefreshing(false);
    return result;
  };

  return { insights, loading, error, refreshing, fetchInsights, refreshInsights };
};

const useWeatherInsightsHelpers = () => {
  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (date: string) => {
    const d = new Date(date);
    return d.toLocaleString('pt-BR');
  };

  const getComfortColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getComfortLabel = (score: number) => {
    if (score >= 80) return 'Muito Confortável';
    if (score >= 60) return 'Confortável';
    if (score >= 40) return 'Moderado';
    if (score >= 20) return 'Desconfortável';
    return 'Muito Desconfortável';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'subindo') return 'text-red-500';
    if (trend === 'caindo') return 'text-blue-500';
    return 'text-gray-500';
  };

  const getClassificationColor = (classification: string) => {
    const lowerClass = classification?.toLowerCase() || '';
    if (lowerClass.includes('muito quente')) return 'bg-red-600 text-white';
    if (lowerClass.includes('quente')) return 'bg-orange-500 text-white';
    if (lowerClass.includes('agradável')) return 'bg-green-500 text-white';
    if (lowerClass.includes('frio')) return 'bg-blue-500 text-white';
    if (lowerClass.includes('muito frio')) return 'bg-blue-700 text-white';
    if (lowerClass.includes('chuvoso')) return 'bg-cyan-600 text-white';
    if (lowerClass.includes('úmido')) return 'bg-teal-500 text-white';
    if (lowerClass.includes('seco')) return 'bg-amber-600 text-white';
    return 'bg-gray-500 text-white';
  };

  const formatAlert = (alert: string) => {
    const cleanAlert = alert.replace(/[^\w\s\u00C0-\u00FF!?:;.,\-()]/gi, '').trim();
    
    if (cleanAlert.toLowerCase().includes('condições normais')) {
      return { text: cleanAlert, type: 'success' };
    }
    if (cleanAlert.toLowerCase().includes('extremo') || cleanAlert.toLowerCase().includes('intensa')) {
      return { text: cleanAlert, type: 'danger' };
    }
    return { text: cleanAlert, type: 'warning' };
  };

  const getAlertIconColor = (type: string) => {
    if (type === 'success') return 'green-600';
    if (type === 'danger') return 'red-600';
    return 'yellow-600';
  };

  const getAlertBgColor = (type: string) => {
    if (type === 'success') return 'bg-green-50 border border-green-200';
    if (type === 'danger') return 'bg-red-50 border border-red-200';
    return 'bg-yellow-50 border border-yellow-200';
  };

  const getWindDescription = (speed: number | null) => {
    if (!speed) return 'Sem dados';
    if (speed < 5) return 'Calmo';
    if (speed < 15) return 'Moderado';
    if (speed < 25) return 'Ventoso';
    if (speed < 35) return 'Muito Ventoso';
    return 'Tempestuoso';
  };

  const getRainDescription = (rainfall: number | null) => {
    if (!rainfall || rainfall === 0) return 'Sem chuva';
    if (rainfall < 2.5) return 'Chuvisco';
    if (rainfall < 7.6) return 'Chuva leve';
    if (rainfall < 50) return 'Chuva moderada';
    if (rainfall < 100) return 'Chuva forte';
    return 'Chuva muito forte';
  };

  return {
    formatDate,
    formatDateTime,
    getComfortColor,
    getComfortLabel,
    getTrendIcon,
    getClassificationColor,
    formatAlert,
    getAlertIconColor,
    getAlertBgColor,
    getWindDescription,
    getRainDescription
  };
};

export { useWeatherInsights, useWeatherInsightsHelpers };
