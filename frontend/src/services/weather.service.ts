import api from './api';
import type { WeatherLog, WeatherInsights, PaginatedWeatherResponse } from '@/types';

export type { WeatherLog, WeatherInsights } from '@/types';

export const weatherService = {
  async getLogs(limit: number = 100): Promise<WeatherLog[]> {
    const response = await api.get(`/api/weather/logs?limit=${limit}`);
    return response.data;
  },

  async getLogsPaginated(page: number = 1, limit: number = 10): Promise<PaginatedWeatherResponse> {
    const response = await api.get(`/api/weather/logs?page=${page}&limit=${limit}`);
    return response.data;
  },

  async getLatest(): Promise<WeatherLog | null> {
    const response = await api.get('/api/weather/latest');
    return response.data;
  },

  async getInsights(): Promise<WeatherInsights> {
    const response = await api.get('/api/weather/insights');
    return response.data;
  },

  async exportCSV(): Promise<void> {
    const response = await api.get('/api/weather/export/csv', {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `weather-data-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async exportXLSX(): Promise<void> {
    const response = await api.get('/api/weather/export/xlsx', {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `weather-data-${Date.now()}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};