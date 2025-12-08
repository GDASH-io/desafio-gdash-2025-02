import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { WeatherData, WeatherInsights } from '@/types';
import { getTrendColor } from '@/helpers';

interface WeatherTrendIconProps {
  latest: WeatherData | null;
  insights: WeatherInsights | null;
}

export function WeatherTrendIcon({ latest, insights }: WeatherTrendIconProps) {
  if (!insights || !latest) {
    return <Minus className="w-5 h-5 text-gray-400" />;
  }
  
  const hour = new Date(latest.timestamp).getHours();
  const color = getTrendColor(insights.trend, hour);
  
  if (insights.trend === 'rising') {
    return <TrendingUp className={`w-5 h-5 ${color}`} />;
  }
  
  if (insights.trend === 'falling') {
    return <TrendingDown className={`w-5 h-5 ${color}`} />;
  }
  
  return <Minus className={`w-5 h-5 ${color}`} />;
}
