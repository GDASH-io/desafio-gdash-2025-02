import { WEATHER_CODE_MAP } from '@/constants';

export function getWeatherDescription(code?: number): { label: string; icon: 'sun' | 'cloud' | 'rain' } {
  if (!code && code !== 0) {
    return { label: 'Desconhecido', icon: 'cloud' };
  }
  
  const numericCode = typeof code === 'string' ? parseInt(code, 10) : code;
  const description = WEATHER_CODE_MAP[numericCode];
  
  if (description) {
    return description;
  }
  
  console.warn('Weather code not mapped:', numericCode);
  return { label: 'Desconhecido', icon: 'cloud' };
}

export function getTrendColor(trend: 'rising' | 'falling' | 'stable', hour: number): string {
  const isNight = hour < 6 || hour >= 20;
  const isDawn = hour >= 6 && hour < 8;
  const isDusk = hour >= 18 && hour < 20;
  
  if (trend === 'rising') {
    if (isNight) return 'text-purple-400';
    if (isDawn || isDusk) return 'text-orange-400';
    return 'text-red-500';
  }
  
  if (trend === 'falling') {
    if (isNight) return 'text-indigo-400';
    if (isDawn || isDusk) return 'text-cyan-400';
    return 'text-blue-500';
  }
  
  return isNight ? 'text-gray-300' : 'text-gray-400';
}
