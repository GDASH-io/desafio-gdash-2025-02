import { CurrentWeatherCard } from '../CurrentWeatherCard';
import { WeatherMetricCard } from '../WeatherMetricCard';
import { AlertsPanel } from '../AlertsPanel';
import { ExportPanel } from '../ExportPanel';
import { StatisticsPanel } from '../StatisticsPanel';
import { Wind, Droplets, CloudRain, Gauge, Eye } from 'lucide-react';
import type { WeatherData, WeatherInsights } from '@/types';

interface OverviewTabProps {
  latestWeather: WeatherData;
  weatherInsights: WeatherInsights | null;
  trendIcon: React.ReactNode;
  onExportCSV: () => void;
  onExportXLSX: () => void;
  isExporting: boolean;
}

export function OverviewTab({
  latestWeather,
  weatherInsights,
  trendIcon,
  onExportCSV,
  onExportXLSX,
  isExporting,
}: OverviewTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <CurrentWeatherCard 
          weather={latestWeather} 
          trendIcon={trendIcon} 
          summary={weatherInsights?.summary} 
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <WeatherMetricCard 
            icon={Wind} 
            label="Vento" 
            value={latestWeather.wind_speed.toFixed(1)} 
            unit="km/h" 
          />
          <WeatherMetricCard 
            icon={Droplets} 
            label="Umidade" 
            value={latestWeather.humidity.toFixed(0)} 
            unit="%" 
          />
          <WeatherMetricCard 
            icon={CloudRain} 
            label="Chuva" 
            value={latestWeather.rain?.toFixed(1) || '0'} 
            unit="mm" 
          />
          <WeatherMetricCard 
            icon={Gauge} 
            label="Precipitação" 
            value={latestWeather.precipitation?.toFixed(1) || '0'} 
            unit="mm" 
          />
          <WeatherMetricCard 
            icon={Eye} 
            label="Direção Vento" 
            value={latestWeather.wind_direction?.toFixed(0) || '-'} 
            unit="°" 
          />
          {weatherInsights && (
            <WeatherMetricCard 
              icon={Gauge} 
              label="Conforto" 
              value={weatherInsights.comfortScore.toString()} 
              unit="/100" 
            />
          )}
        </div>
      </div>

      <aside className="space-y-4">
        {weatherInsights && weatherInsights.alerts.length > 0 && (
          <AlertsPanel alerts={weatherInsights.alerts} />
        )}

        <ExportPanel 
          onExportCSV={onExportCSV} 
          onExportXLSX={onExportXLSX} 
          isExporting={isExporting} 
        />

        {weatherInsights && <StatisticsPanel insights={weatherInsights} />}
      </aside>
    </div>
  );
}
