import type { WeatherData, WeatherFilters, WeatherCondition } from '@/types';
import { isWithinTimeRange } from './date.helper';

export function filterWeatherLogs(logs: WeatherData[], filters: WeatherFilters): WeatherData[] {
  let filtered = [...logs];

  if (filters.timeRange !== 'all') {
    filtered = filtered.filter((log) => isWithinTimeRange(log.timestamp, filters.timeRange));
  }

  if (filters.weatherCondition !== 'all') {
    filtered = filtered.filter((log) => matchesWeatherCondition(log, filters.weatherCondition));
  }

  filtered = sortWeatherLogs(filtered, filters.sortBy);

  return filtered;
}

function matchesWeatherCondition(log: WeatherData, condition: WeatherCondition): boolean {
  const code = log.weather_code || 0;
  
  switch (condition) {
    case 'clear':
      return code === 0 || code === 1;
    case 'cloudy':
      return code === 2 || code === 3;
    case 'rainy':
      return code >= 51 && code <= 82;
    case 'foggy':
      return code >= 45 && code <= 48;
    default:
      return true;
  }
}

function sortWeatherLogs(logs: WeatherData[], sortBy: WeatherFilters['sortBy']): WeatherData[] {
  return logs.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      case 'oldest':
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      case 'temp-high':
        return b.temperature - a.temperature;
      case 'temp-low':
        return a.temperature - b.temperature;
      case 'humidity-high':
        return b.humidity - a.humidity;
      case 'humidity-low':
        return a.humidity - b.humidity;
      default:
        return 0;
    }
  });
}
