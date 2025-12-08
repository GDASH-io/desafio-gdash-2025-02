import { Card, CardContent } from '@/components/ui/card';
import { Sun, Cloud, CloudRain, Moon, CloudMoon } from 'lucide-react';
import type { WeatherLog } from '@/services/weather.service';
import { getWeatherDescription } from '@/utils/weather';
import { useTemperature } from '@/contexts/TemperatureContext';

interface CurrentWeatherCardProps {
  weather: WeatherLog;
  trendIcon: React.ReactNode;
  summary?: string;
}

export function CurrentWeatherCard({ weather, trendIcon, summary }: CurrentWeatherCardProps) {
  const { convertTemperature, getUnitSymbol } = useTemperature();
  const weatherInfo = getWeatherDescription(weather.weather_code);
  const timestamp = new Date(weather.timestamp);
  
  const hour = timestamp.getHours();
  const isNight = hour < 6 || hour >= 20;
  const isDawn = hour >= 6 && hour < 8;
  const isDusk = hour >= 18 && hour < 20;

  const iconProps = { className: "w-8 h-8 md:w-10 md:h-10 text-white" };
  
  const renderIcon = () => {
    if (isNight) {
      if (weatherInfo.icon === 'sun' || weatherInfo.icon === 'cloud') {
        return <Moon {...iconProps} />;
      }
      return <CloudMoon {...iconProps} />;
    }
    
    if (weatherInfo.icon === 'sun') return <Sun {...iconProps} />;
    if (weatherInfo.icon === 'cloud') return <Cloud {...iconProps} />;
    return <CloudRain {...iconProps} />;
  };
  
  const getBackgroundColor = () => {
    if (isNight) {
      return 'bg-gradient-to-br from-indigo-700 to-purple-900';
    } else if (isDawn) {
      return 'bg-gradient-to-br from-orange-300 to-pink-400';
    } else if (isDusk) {
      return 'bg-gradient-to-br from-orange-400 to-rose-500';
    } else {
      return 'bg-gradient-to-br from-yellow-300 to-orange-400';
    }
  };

  const displayTemp = convertTemperature(weather.temperature);
  const displayApparentTemp = convertTemperature(
    weather.apparent_temperature || weather.temperature
  );
  const unitSymbol = getUnitSymbol();

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-4 md:p-6">
        <div className="flex items-start gap-4 md:gap-6">
          <div className="relative">
            <div className={`w-14 h-14 md:w-20 md:h-20 rounded-full flex items-center justify-center ${getBackgroundColor()}`}>
              {renderIcon()}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500 font-medium">Clima Atual</p>
                <p className="text-lg md:text-2xl font-semibold text-gray-900">
                  {timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {trendIcon}
              </div>
            </div>

            <div className="flex items-center gap-4 md:gap-6 mt-4">
              <div className="flex items-start gap-1">
                <span className="text-4xl md:text-6xl font-bold text-gray-900">
                  {displayTemp.toFixed(1)}
                </span>
                <span className="text-base md:text-2xl font-semibold text-gray-500 mt-3">{unitSymbol}</span>
              </div>

              <div className="ml-auto text-right">
                <p className="text-sm md:text-base font-medium text-gray-700">{weatherInfo.label}</p>
                <p className="text-xs md:text-sm text-gray-500">
                  Sensação {displayApparentTemp.toFixed(1)}{unitSymbol}
                </p>
              </div>
            </div>

            {summary && (
              <p className="mt-4 text-sm text-gray-600 border-t pt-3">
                {summary}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
