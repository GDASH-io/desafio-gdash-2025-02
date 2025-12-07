import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from 'recharts';

type Weather = {
  _id: string;
  temperature: number;
  humidity: number;
  date: string;
  location: string;
  rain: number;
  rainProbability: number;
  windSpeed: number;
  clouds: number;
};

interface WeatherChartsProps {
  entries: Weather[];
  isDark: boolean;
}

export function WeatherCharts({ entries, isDark }: WeatherChartsProps) {
  const data = entries
    .slice()
    .sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime(),
    )
    .map(entry => ({
      ...entry,
      dateLabel: new Date(entry.date).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }),
    }));

  if (data.length === 0) {
    return (
      <p
        className={`text-sm ${
          isDark ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        Nenhum dado disponível para exibir gráficos com os filtros atuais.
      </p>
    );
  }

  const axisColor = isDark ? '#cbd5f5' : '#1e293b';
  const gridColor = isDark ? '#1f2937' : '#e5e7eb';
  const tempColor = '#38bdf8';
  const humidityColor = '#4ade80';
  const rainColor = '#6366f1';

  const panelClass =
    'rounded-2xl p-4 border transition-colors';
  const panelBg = isDark
    ? 'bg-slate-950/40 border-slate-800/40'
    : 'bg-white border-slate-200';

  const titleColor = isDark ? 'text-slate-100' : 'text-slate-800';
  const subtitleColor = isDark ? 'text-slate-400' : 'text-slate-500';

  const tooltipBg = isDark ? '#020617' : '#ffffff';
  const tooltipBorder = isDark ? '#1f2937' : '#e5e7eb';
  const tooltipLabel = isDark ? '#e5e7eb' : '#020617';

  return (
    <div className="space-y-6">
      <div className={`${panelClass} ${panelBg}`}>
        <h3 className={`text-sm font-semibold mb-1 ${titleColor}`}>
          Temperatura ao longo do tempo
        </h3>
        <p className={`text-xs mb-3 ${subtitleColor}`}>
          Evolução da temperatura.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
              <XAxis
                dataKey="dateLabel"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                unit="°C"
                tickFormatter={(value: any) =>
                  Math.round(Number(value)).toString()
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{
                  color: tooltipLabel,
                }}
                formatter={(value, name) => {
                  if (name === 'Temperatura (°C)') {
                    return [Math.round(Number(value)), name];
                  }
                  return [value, name];
                }}
              />
              <Legend
                formatter={value => (
                  <span
                    style={{
                      color: axisColor,
                      fontSize: 11,
                    }}
                  >
                    {value}
                  </span>
                )}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                name="Temperatura (°C)"
                stroke={tempColor}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={`${panelClass} ${panelBg}`}>
        <h3 className={`text-sm font-semibold mb-1 ${titleColor}`}>
          Chuva e probabilidade de chuva
        </h3>
        <p className={`text-xs mb-3 ${subtitleColor}`}>
          Volume de chuva (mm) e probabilidade (%) ao longo do tempo.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
              <XAxis
                dataKey="dateLabel"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                tickFormatter={(value: number) => Math.round(Number(value)).toString()}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{
                  color: tooltipLabel,
                }}
              />
              <Legend
                formatter={value => (
                  <span
                    style={{
                      color: axisColor,
                      fontSize: 11,
                    }}
                  >
                    {value}
                  </span>
                )}
              />
              <Bar
                dataKey="rain"
                name="Chuva (mm)"
                fill={rainColor}
                radius={[4, 4, 0, 0]}
              />
              <Line
                type="monotone"
                dataKey="rainProbability"
                name="Prob. chuva (%)"
                stroke={humidityColor}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 4 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={`${panelClass} ${panelBg}`}>
        <h3 className={`text-sm font-semibold mb-1 ${titleColor}`}>
          Umidade relativa do ar
        </h3>
        <p className={`text-xs mb-3 ${subtitleColor}`}>
          Variação da umidade (%) ao longo do tempo.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
              <XAxis
                dataKey="dateLabel"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{
                  color: tooltipLabel,
                }}
              />
              <Legend
                formatter={value => (
                  <span
                    style={{
                      color: axisColor,
                      fontSize: 11,
                    }}
                  >
                    {value}
                  </span>
                )}
              />
              <Line
                type="monotone"
                dataKey="humidity"
                name="Umidade (%)"
                stroke={humidityColor}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}