export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  TIMEOUT: 10000,
} as const;

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
} as const;

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  HOME: '/',
} as const;

export const QUERY_KEYS = {
  WEATHER_LATEST: 'weather-latest',
  WEATHER_LOGS: 'weather-logs',
  WEATHER_INSIGHTS: 'weather-insights',
  USER_PROFILE: 'user-profile',
} as const;

export const TEMPERATURE_UNITS = {
  CELSIUS: 'C',
  FAHRENHEIT: 'F',
} as const;

export const REFETCH_INTERVALS = {
  WEATHER: 60000, // 1 minute
  USER: 300000, // 5 minutes
} as const;
