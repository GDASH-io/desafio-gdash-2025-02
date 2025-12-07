import api, { setAccessToken, clearAccessToken } from '@/services/api';
import type { LoginFormData, AuthResponse } from '@/services/auth/auth.schema';

export const authService = {
  async login(credentials: LoginFormData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.data.access_token) {
      setAccessToken(response.data.access_token);
    }
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      clearAccessToken();
      document.cookie = 'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    }
  },


  async getCurrentUser() {
    const response = await api.get('/users/me');
    return response.data;
  },

  isAuthenticated(): boolean {
    const hasAccessToken = typeof window !== 'undefined' && !!localStorage.getItem('access_token');
    const hasRefreshToken = document.cookie.split(';').some((cookie) => 
      cookie.trim().startsWith('refresh_token=')
    );
    return hasAccessToken || hasRefreshToken;
  },
};
