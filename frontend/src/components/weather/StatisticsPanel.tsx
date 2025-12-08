import { Card, CardContent } from '@/components/ui/card';
import type { WeatherInsights } from '@/services/weather.service';
import { useTemperature } from '@/contexts/TemperatureContext';

interface StatisticsPanelProps {
  insights: WeatherInsights;
}

export function StatisticsPanel({ insights }: StatisticsPanelProps) {
  const { formatTemperature } = useTemperature();
  
  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Estatísticas (72h)</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Temp. Média:</span>
            <span className="font-semibold">{formatTemperature(insights.averageTemperature)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Temp. Máxima:</span>
            <span className="font-semibold text-red-600">{formatTemperature(insights.maxTemperature)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Temp. Mínima:</span>
            <span className="font-semibold text-blue-600">{formatTemperature(insights.minTemperature)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Umidade Média:</span>
            <span className="font-semibold">{insights.averageHumidity}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Registros:</span>
            <span className="font-semibold">{insights.totalRecords}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
