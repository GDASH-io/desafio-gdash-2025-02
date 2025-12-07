import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 segundos de timeout (aumentado para debug)
});

// Request interceptor para adicionar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Não abortar requisições - deixar o React Query tratar o erro
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Só redireciona se não estiver já na página de login e se não for uma requisição que já foi cancelada
      if (currentPath !== '/login' && currentPath !== '/' && !error.config?.__isRetry) {
        localStorage.removeItem('token');
        // Usar requestAnimationFrame para não interromper a requisição atual
        requestAnimationFrame(() => {
          // Só redireciona se ainda não tiver token (não foi feito login durante a requisição)
          if (!localStorage.getItem('token')) {
            window.location.href = '/login';
          }
        });
      }
    }
    // Sempre rejeita o erro para o React Query tratar
    return Promise.reject(error);
  }
);

export default api;

