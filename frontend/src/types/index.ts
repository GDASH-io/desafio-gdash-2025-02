export interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WeatherLog {
  id: string;
  location: string;
  temperature_c: number;
  humidity_pct: number;
  condition: string;
  timestamp: string;
  createdAt?: string;
}

export interface WeatherInsight {
  id: string;
  title: string;
  content: string;
  type: string;
  metadata?: Record<string, unknown>;
  summary_text?: string;
  summary_text_ia?: string; 
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
}
