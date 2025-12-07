import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { WeatherCharts } from './Charts';
import type { Weather } from '@/types/weather';

interface WeatherChartsTabProps {
  isDark: boolean;
  cardBg: string;
  loadingCharts: boolean;
  allEntries: Weather[];
}

export function WeatherChartsTab({
  isDark,
  cardBg,
  loadingCharts,
  allEntries,
}: WeatherChartsTabProps) {
  return (
    <Card
      className={`${cardBg} shadow-[0_0_40px_rgba(56,189,248,0.08)] rounded-3xl`}
    >
      <CardHeader className="border-b border-slate-800/40 pb-3">
        <CardTitle
          className={isDark ? 'text-slate-400' : 'text-slate-500'}
        >
          Gráficos
        </CardTitle>
        <CardDescription
          className={isDark ? 'text-slate-400' : 'text-slate-500'}
        >
          Visualizações de temperatura, chuva e umidade baseadas nos
          registros filtrados (todos os registros, não apenas a página atual).
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {loadingCharts ? (
          <p
            className={
              isDark ? 'text-sm text-slate-300' : 'text-sm text-slate-600'
            }
          >
            Carregando dados dos gráficos...
          </p>
        ) : (
          <WeatherCharts entries={allEntries} isDark={isDark} />
        )}
      </CardContent>
    </Card>
  );
}