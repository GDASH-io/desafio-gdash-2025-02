import api from './api';

export interface WeatherLog {
  _id: string;
  timestamp: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  precipitation: number;
  cloud_cover: number;
  weather_code: number;
  pressure_msl?: number;
  latitude: number;
  longitude: number;
}

export interface WeatherResponse {
  data: WeatherLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const weatherService = {
  async getLogs(
    page = 1,
    limit = 20,
    startDate?: string,
    endDate?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
  ): Promise<WeatherResponse> {
    const params: any = { page, limit };
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (sortBy) params.sortBy = sortBy;
    if (sortOrder) params.sortOrder = sortOrder;

    try {
      const { data } = await api.get<WeatherResponse>('/weather/logs', { params });
      return data;
    } catch (error: any) {
      console.error('Error fetching weather logs:', error);
      // Return empty response instead of throwing
      return {
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      };
    }
  },

  async getLatest(): Promise<WeatherLog | null> {
    try {
      console.log('📡 Fetching latest weather data...');
      const { data } = await api.get<WeatherLog>('/weather/logs/latest', {
        timeout: 5000, // 5 segundos de timeout (backend deve responder em 2-3s)
      });
      console.log('✅ Latest weather data received:', data);
      return data;
    } catch (error: any) {
      // Se for erro de cancelamento ou timeout, não logar como erro crítico
      if (error.code === 'ECONNABORTED' || error.code === 'ERR_CANCELED') {
        console.warn('⚠️ Request cancelled or timeout:', error.message);
        return null;
      }
      // Se for 401, retornar null e deixar o interceptor tratar o redirecionamento
      if (error.response?.status === 401) {
        return null;
      }
      // Log apenas erros não esperados
      if (error.response?.status !== 404) {
        console.error('❌ Error fetching latest weather:', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
        });
      }
      return null; // Retornar null em vez de throw para não quebrar o UI
    }
  },

  async getStats(): Promise<any> {
    try {
      console.log('📊 Fetching weather stats...');
      const { data } = await api.get('/weather/logs/stats');
      console.log('✅ Weather stats received:', data);
      return data;
    } catch (error: any) {
      console.error('❌ Error fetching weather stats:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
      });
      // Se for 401, retornar null (não throw) para não quebrar a UI
      if (error.response?.status === 401) {
        console.warn('⚠️ Unauthorized - token may be missing or expired');
        return {
          total: 0,
          average: {},
          min: {},
          max: {},
        };
      }
      // Return empty stats instead of throwing para outros erros
      return {
        total: 0,
        average: {},
        min: {},
        max: {},
      };
    }
  },
};

