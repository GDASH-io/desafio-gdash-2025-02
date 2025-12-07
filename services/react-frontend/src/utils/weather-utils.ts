import { WeatherLog } from '../services/weather';
import { startOfWeek, subWeeks, isToday, isYesterday } from 'date-fns';

export function calculateTrend(current: number, previous: number): {
  value: number;
  percent: number;
  direction: 'up' | 'down' | 'neutral';
} {
  const diff = current - previous;
  const percent = previous !== 0 ? (diff / previous) * 100 : 0;
  return {
    value: diff,
    percent,
    direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral',
  };
}

export function getTodayData(logs: WeatherLog[]): WeatherLog[] {
  return logs.filter((log) => isToday(new Date(log.timestamp)));
}

export function getYesterdayData(logs: WeatherLog[]): WeatherLog[] {
  return logs.filter((log) => isYesterday(new Date(log.timestamp)));
}

export function getThisWeekData(logs: WeatherLog[]): WeatherLog[] {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  return logs.filter(
    (log) => new Date(log.timestamp) >= weekStart && new Date(log.timestamp) <= new Date()
  );
}

export function getLastWeekData(logs: WeatherLog[]): WeatherLog[] {
  const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
  const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  return logs.filter(
    (log) =>
      new Date(log.timestamp) >= lastWeekStart && new Date(log.timestamp) < thisWeekStart
  );
}

export function calculateAverage(logs: WeatherLog[], field: keyof WeatherLog): number {
  if (logs.length === 0) return 0;
  const values = logs.map((log) => Number(log[field])).filter((v) => !isNaN(v));
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function getComparativeData(logs: WeatherLog[]) {
  const today = getTodayData(logs);
  const yesterday = getYesterdayData(logs);
  const thisWeek = getThisWeekData(logs);
  const lastWeek = getLastWeekData(logs);

  return {
    today: {
      temperature: calculateAverage(today, 'temperature_2m'),
      humidity: calculateAverage(today, 'relative_humidity_2m'),
      wind: calculateAverage(today, 'wind_speed_10m'),
      precipitation: calculateAverage(today, 'precipitation'),
    },
    yesterday: {
      temperature: calculateAverage(yesterday, 'temperature_2m'),
      humidity: calculateAverage(yesterday, 'relative_humidity_2m'),
      wind: calculateAverage(yesterday, 'wind_speed_10m'),
      precipitation: calculateAverage(yesterday, 'precipitation'),
    },
    thisWeek: {
      temperature: calculateAverage(thisWeek, 'temperature_2m'),
      humidity: calculateAverage(thisWeek, 'relative_humidity_2m'),
      wind: calculateAverage(thisWeek, 'wind_speed_10m'),
      precipitation: calculateAverage(thisWeek, 'precipitation'),
    },
    lastWeek: {
      temperature: calculateAverage(lastWeek, 'temperature_2m'),
      humidity: calculateAverage(lastWeek, 'relative_humidity_2m'),
      wind: calculateAverage(lastWeek, 'wind_speed_10m'),
      precipitation: calculateAverage(lastWeek, 'precipitation'),
    },
  };
}

