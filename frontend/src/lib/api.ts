import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://backend:3000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Ensure headers object exists and assign Authorization safely
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Weather API
export const weatherAPI = {
  getLogs: (page = 1, size = 50) =>
    api.get(`/api/weather/logs`, { params: { page, size } }),

  getInsights: (start?: string, end?: string) =>
    api.get(`/api/weather/insights`, { params: { start, end } }),

  exportCSV: () =>
    api.get(`/api/weather/export.csv`, { responseType: 'blob' }),

  exportXLSX: () =>
    api.get(`/api/weather/export.xlsx`, { responseType: 'blob' }),
};

// AI API
export const aiAPI = {
  getInsights: (limit = 10) => api.get(`/api/ai/insights`, { params: { limit } }),
  generateInsight: (start?: string, end?: string) => api.post(`/api/ai/insights/generate`, { start, end }),
  getInsightById: (id: string) => api.get(`/api/ai/insights/${id}`),
};

// Users API (mock for now - implement backend later)
export const usersAPI = {
  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),

  getAll: () => api.get('/api/users'),

  create: (data: any) => api.post('/api/users', data),

  update: (id: string | number, data: any) => api.put(`/api/users/${id}`, data),

  delete: (id: string | number) => api.delete(`/api/users/${id}`),
};

// Pokemon API (optional public API example)
export const pokemonAPI = {
  getList: (offset = 0, limit = 20) =>
    axios.get(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`),
  
  getDetails: (nameOrId: string) =>
    axios.get(`https://pokeapi.co/api/v2/pokemon/${nameOrId}`),
};
