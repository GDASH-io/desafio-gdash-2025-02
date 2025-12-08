import { WEATHER_CODE_MAP } from '@/constants';

export function getWeatherDescription(code?: number): { label: string; icon: 'sun' | 'cloud' | 'rain' } {
  if (!code && code !== 0) return { label: 'Desconhecido', icon: 'cloud' };
  
  const numericCode = typeof code === 'string' ? parseInt(code, 10) : code;
  
  const description = WEATHER_CODE_MAP[numericCode];
  if (description) {
    return description;
  }
  
  console.warn('Weather code not mapped:', numericCode);
  return { label: 'Desconhecido', icon: 'cloud' };
}
