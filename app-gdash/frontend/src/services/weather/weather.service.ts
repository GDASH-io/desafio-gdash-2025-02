import api from '@/services/api';
import {
  weatherLogsResponseSchema,
  weatherInsightSchema,
  type WeatherLogsResponse,
  type WeatherInsight,
} from '@/services/weather/weather.schema';
import { validateData } from '@/utils/validation';

export const weatherService = {
  async getLogs(page: number, limit: number): Promise<WeatherLogsResponse> {
    const response = await api.get('/weather/logs', {
      params: { page, limit },
    });
    return validateData(weatherLogsResponseSchema, response.data);
  },

  async getInsights(): Promise<WeatherInsight> {
    const response = await api.get('/weather/insights');
    return validateData(weatherInsightSchema, response.data);
  },

  async exportCSV(): Promise<Blob> {
    const response = await api.get('/weather/export.csv', {
      responseType: 'blob',
    });
    return response.data;
  },

  async exportXLSX(): Promise<Blob> {
    const response = await api.get('/weather/export.xlsx', {
      responseType: 'blob',
    });
    return response.data;
  },

  downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};

