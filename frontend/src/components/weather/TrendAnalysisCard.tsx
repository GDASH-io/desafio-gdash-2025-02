import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { WeatherInsights } from '@/services/weather.service';

interface TrendAnalysisCardProps {
  insights: WeatherInsights;
}

export function TrendAnalysisCard({ insights }: TrendAnalysisCardProps) {
  const getTrendContent = () => {
    if (insights.trend === 'rising') {
      return {
        icon: <TrendingUp className="w-12 h-12 text-red-500" />,
        title: 'Temperaturas em Elevação',
        description: 'Tendência de aumento nas próximas horas'
      };
    }
    if (insights.trend === 'falling') {
      return {
        icon: <TrendingDown className="w-12 h-12 text-blue-500" />,
        title: 'Temperaturas em Queda',
        description: 'Tendência de redução nas próximas horas'
      };
    }
    return {
      icon: <Minus className="w-12 h-12 text-gray-400" />,
      title: 'Temperatura Estável',
      description: 'Sem mudanças significativas previstas'
    };
  };

  const trendContent = getTrendContent();

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Análise de Tendência</h3>
        <div className="flex items-center gap-4">
          {trendContent.icon}
          <div>
            <p className="font-semibold text-gray-900">{trendContent.title}</p>
            <p className="text-sm text-gray-600">{trendContent.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
