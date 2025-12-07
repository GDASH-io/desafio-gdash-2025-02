import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WeatherInsight } from '@/services/weather/weather.schema';
import { Info, Thermometer, Droplets, Cloud, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface InsightsCardProps {
  insights: WeatherInsight;
}

export function InsightsCard({ insights }: InsightsCardProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5" />
          Insights de IA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Resumo */}
        {insights.summary && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Resumo dos Dados
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2 bg-muted rounded-md">
                <span className="text-muted-foreground">Total de Registros:</span>
                <Badge variant="secondary">{insights.summary.totalRecords}</Badge>
              </div>
              <div className="p-2 bg-muted rounded-md">
                <p className="text-muted-foreground mb-1">Período:</p>
                <p className="font-medium">
                  {formatDate(insights.summary.dateRange.from)} até{' '}
                  {formatDate(insights.summary.dateRange.to)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Temperatura */}
        {insights.temperature && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Thermometer className="h-4 w-4" />
              Temperatura
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 bg-muted rounded-md text-center">
                <p className="text-xs text-muted-foreground mb-1">Média</p>
                <p className="text-lg font-semibold">{insights.temperature.average}°C</p>
              </div>
              <div className="p-3 bg-muted rounded-md text-center">
                <p className="text-xs text-muted-foreground mb-1">Máxima</p>
                <p className="text-lg font-semibold text-red-600">
                  {insights.temperature.maximum}°C
                </p>
              </div>
              <div className="p-3 bg-muted rounded-md text-center">
                <p className="text-xs text-muted-foreground mb-1">Mínima</p>
                <p className="text-lg font-semibold text-blue-600">
                  {insights.temperature.minimum}°C
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Umidade */}
        {insights.humidity && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Droplets className="h-4 w-4" />
              Umidade
            </h4>
            <div className="p-3 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground mb-1">Média</p>
              <p className="text-2xl font-semibold">{insights.humidity.average}%</p>
            </div>
          </div>
        )}

        {/* Condições */}
        {insights.conditions && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Cloud className="h-4 w-4" />
              Condições Climáticas
            </h4>
            <div className="space-y-2">
              <div className="p-3 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground mb-2">Condição Mais Comum:</p>
                <Badge className="text-sm py-1 px-3">
                  {insights.conditions.mostCommon}
                </Badge>
              </div>
              {Object.keys(insights.conditions.distribution).length > 0 && (
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground mb-2">Distribuição:</p>
                  <div className="space-y-1">
                    {Object.entries(insights.conditions.distribution).map(([condition, count]) => (
                      <div
                        key={condition}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate flex-1">{condition}</span>
                        <Badge variant="outline" className="ml-2">
                          {count}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recomendações */}
        {insights.recommendations && insights.recommendations.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3">Recomendações</h4>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              {insights.recommendations.map((rec, index) => (
                <li key={index} className="pl-2">{rec}</li>
              ))}
            </ul>
          </div>
        )}

        {insights.recommendations && insights.recommendations.length === 0 && (
          <div className="text-sm text-muted-foreground italic">
            Nenhuma recomendação disponível no momento.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

