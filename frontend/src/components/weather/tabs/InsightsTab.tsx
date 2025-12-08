import { Card, CardContent } from '@/components/ui/card';
import { TrendAnalysisCard } from '../TrendAnalysisCard';
import { ComfortScoreCard } from '../ComfortScoreCard';
import type { WeatherInsights } from '@/types';

interface InsightsTabProps {
  weatherInsights: WeatherInsights | null;
}

export function InsightsTab({ weatherInsights }: InsightsTabProps) {
  if (!weatherInsights) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="bg-white border-none shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo</h3>
          <p className="text-gray-700 leading-relaxed">{weatherInsights.summary}</p>
        </CardContent>
      </Card>

      <TrendAnalysisCard insights={weatherInsights} />

      <div className="md:col-span-2">
        <ComfortScoreCard score={weatherInsights.comfortScore} />
      </div>
    </div>
  );
}
