const API_BASE_URL = 'http://localhost:3000';

type WeatherInsightsAPI = {
  getInsights: (days?: number) => Promise<any>;
  exportAll: () => Promise<Blob>;
  exportByDay: (date: string) => Promise<Blob>;
  getAvailableDates: () => Promise<any>;
};

export const weatherInsightsAPI = (): WeatherInsightsAPI => ({
  getInsights: async (days: number = 3) => {
    const response = await fetch(`${API_BASE_URL}/api/weather/insights?days=${days}`);
    if (!response.ok) throw new Error('Erro ao buscar insights');
    return response.json();
  },

  exportAll: async () => {
    const response = await fetch(`${API_BASE_URL}/weather/export/all`);
    if (!response.ok) throw new Error('Erro ao exportar dados');
    return response.blob();
  },

  exportByDay: async (date: string) => {
    const response = await fetch(`${API_BASE_URL}/weather/export/day/${date}`);
    if (!response.ok) throw new Error('Erro ao exportar dados do dia');
    return response.blob();
  },

  getAvailableDates: async () => {
    const response = await fetch(`${API_BASE_URL}/weather/export/available-dates`);
    if (!response.ok) throw new Error('Erro ao buscar datas');
    return response.json();
  }
});