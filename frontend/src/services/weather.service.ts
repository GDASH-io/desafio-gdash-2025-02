import api from './api';

export interface WeatherLog {
  _id: string;
  temperatura: number;
  umidade: number;
  velocidade_vento: number;
  condicao: string;
  cidade: string;
  timestamp: string;
  createdAt: string;
}

export interface WeatherLogsResponse {
  data: WeatherLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Insights {
  resumo: {
    total_registros: number;
    temperatura_media: number;
    temperatura_maxima: number;
    temperatura_minima: number;
    umidade_media: number;
    tendencia: string;
  };
  conforto: {
    pontuacao: number;
    classificacao: string;
  };
  classificacao_clima: string;
  alertas: string[];
  insights_texto: string;
}

export const weatherService = {
  getLogs: async (page = 1, limit = 10, cidade?: string, condicao?: string): Promise<WeatherLogsResponse> => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (cidade) params.append('cidade', cidade);
    if (condicao) params.append('condicao', condicao);
    const response = await api.get<WeatherLogsResponse>(`/api/weather/logs?${params}`);
    return response.data;
  },
  
  getLatest: async (): Promise<WeatherLog> => {
    const response = await api.get<WeatherLog>('/api/weather/latest');
    return response.data;
  },
  
  getInsights: async (): Promise<Insights> => {
    const response = await api.get<Insights>('/api/weather/insights');
    return response.data;
  },
  
  exportCSV: async (): Promise<void> => {
    const response = await api.get('/api/weather/export.csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'weather_logs.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
  
  exportXLSX: async (): Promise<void> => {
    const response = await api.get('/api/weather/export.xlsx', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'weather_logs.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};

