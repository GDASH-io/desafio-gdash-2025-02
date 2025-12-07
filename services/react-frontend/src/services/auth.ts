import api from './api';

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export const authService = {
  async login(credentials: LoginDto): Promise<AuthResponse> {
    try {
      console.log('📤 Enviando requisição de login para:', '/auth/login');
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      console.log('📥 Resposta recebida:', response.data);
      
      if (response.data?.accessToken) {
        localStorage.setItem('token', response.data.accessToken);
        console.log('✅ Token salvo no localStorage');
      } else {
        console.error('❌ Token não encontrado na resposta');
        throw new Error('Token não recebido do servidor');
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro no authService.login:', error);
      throw error;
    }
  },

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },
};

