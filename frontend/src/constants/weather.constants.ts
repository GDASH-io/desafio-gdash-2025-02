export const WEATHER_CODE_MAP: Record<number, { label: string; icon: 'sun' | 'cloud' | 'rain' }> = {
  0: { label: 'Céu Limpo', icon: 'sun' },
  1: { label: 'Predominantemente Limpo', icon: 'sun' },
  2: { label: 'Parcialmente Nublado', icon: 'cloud' },
  3: { label: 'Nublado', icon: 'cloud' },
  45: { label: 'Neblina', icon: 'cloud' },
  48: { label: 'Neblina com Geada', icon: 'cloud' },
  51: { label: 'Garoa Fraca', icon: 'rain' },
  53: { label: 'Garoa Moderada', icon: 'rain' },
  55: { label: 'Garoa Intensa', icon: 'rain' },
  56: { label: 'Garoa Congelante Fraca', icon: 'rain' },
  57: { label: 'Garoa Congelante Intensa', icon: 'rain' },
  61: { label: 'Chuva Fraca', icon: 'rain' },
  63: { label: 'Chuva Moderada', icon: 'rain' },
  65: { label: 'Chuva Forte', icon: 'rain' },
  66: { label: 'Chuva Congelante Fraca', icon: 'rain' },
  67: { label: 'Chuva Congelante Forte', icon: 'rain' },
  71: { label: 'Neve Fraca', icon: 'rain' },
  73: { label: 'Neve Moderada', icon: 'rain' },
  75: { label: 'Neve Forte', icon: 'rain' },
  77: { label: 'Grãos de Neve', icon: 'rain' },
  80: { label: 'Pancadas de Chuva Fracas', icon: 'rain' },
  81: { label: 'Pancadas de Chuva Moderadas', icon: 'rain' },
  82: { label: 'Pancadas de Chuva Fortes', icon: 'rain' },
  85: { label: 'Pancadas de Neve Fracas', icon: 'rain' },
  86: { label: 'Pancadas de Neve Fortes', icon: 'rain' },
  95: { label: 'Tempestade', icon: 'rain' },
  96: { label: 'Tempestade com Granizo Leve', icon: 'rain' },
  99: { label: 'Tempestade com Granizo Forte', icon: 'rain' },
} as const;

export const TIME_RANGE_OPTIONS = [
  { value: 'all', label: 'Todos os dados' },
  { value: '24h', label: 'Últimas 24 horas' },
  { value: '48h', label: 'Últimas 48 horas' },
  { value: '72h', label: 'Últimas 72 horas' },
  { value: '7d', label: 'Últimos 7 dias' },
] as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mais recente' },
  { value: 'oldest', label: 'Mais antigo' },
  { value: 'temp-high', label: 'Maior temperatura' },
  { value: 'temp-low', label: 'Menor temperatura' },
  { value: 'humidity-high', label: 'Maior umidade' },
  { value: 'humidity-low', label: 'Menor umidade' },
] as const;

export const WEATHER_CONDITION_OPTIONS = [
  { value: 'all', label: 'Todas as condições' },
  { value: 'clear', label: 'Ensolarado' },
  { value: 'cloudy', label: 'Nublado' },
  { value: 'rainy', label: 'Chuvoso' },
  { value: 'foggy', label: 'Nevoeiro' },
] as const;
