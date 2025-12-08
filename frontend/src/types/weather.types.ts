export interface WeatherData {
  _id: string;
  location: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  temperature: number;
  apparent_temperature?: number;
  humidity: number;
  precipitation?: number;
  rain?: number;
  weather_code?: number;
  wind_speed: number;
  wind_direction?: number;
  city?: string;
  createdAt: string;
  updatedAt: string;
}

export type WeatherLog = WeatherData;

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedWeatherResponse {
  data: WeatherData[];
  pagination: PaginationInfo;
}

export interface WeatherInsights {
  summary: string;
  averageTemperature: number;
  averageHumidity: number;
  maxTemperature: number;
  minTemperature: number;
  trend: 'rising' | 'falling' | 'stable';
  comfortScore: number;
  alerts: string[];
  totalRecords: number;
  statistics: WeatherStatistics;
}

export interface WeatherAlert {
  type: 'info' | 'warning' | 'danger';
  message: string;
  icon?: string;
}

export interface WeatherStatistics {
  avgTemperature: number;
  avgHumidity: number;
  maxTemp: number;
  minTemp: number;
  totalReadings: number;
}

export type WeatherCondition = 'all' | 'clear' | 'cloudy' | 'rainy' | 'foggy';
export type TimeRange = 'all' | '24h' | '48h' | '72h' | '7d';
export type SortBy = 'newest' | 'oldest' | 'temp-high' | 'temp-low' | 'humidity-high' | 'humidity-low';

export interface WeatherFilters {
  timeRange: TimeRange;
  sortBy: SortBy;
  weatherCondition: WeatherCondition;
}
