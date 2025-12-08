import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Area, AreaChart, Bar, BarChart, Line, LineChart, Pie, PieChart, RadialBar, RadialBarChart, CartesianGrid, XAxis, YAxis, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import type { WeatherLog } from '@/services/weather.service';
import { useTemperature } from '@/contexts/TemperatureContext';

interface WeatherChartsProps {
  logs: WeatherLog[];
}

function TemperatureTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  const { getUnitSymbol } = useTemperature();
  
  if (!active || !payload || !payload.length) return null;
  
  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      <div className="grid grid-cols-2 gap-2">
        {payload.map((entry, index: number) => (
          <div key={index} className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {entry.name === 'temperatura' ? 'Temperatura' : 'Sensação Térmica'}
            </span>
            <span className="font-bold text-muted-foreground">
              {entry.value.toFixed(1)}{getUnitSymbol()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function getWeatherLabel(code: number): string {
  if (code === 0) return 'ensolarado';
  if (code >= 1 && code <= 3) return 'nublado';
  if (code >= 51 && code <= 67) return 'chuvoso';
  if (code >= 80 && code <= 82) return 'tempestuoso';
  if (code >= 71 && code <= 77) return 'nevado';
  return 'outro';
}

const temperatureChartConfig = {
  temperatura: {
    label: "Temperatura",
    color: "hsl(var(--chart-1))",
  },
  sensacao: {
    label: "Sensação Térmica",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function TemperatureAreaChart({ logs }: WeatherChartsProps) {
  const { convertTemperature } = useTemperature();
  
  const data = logs.slice(0, 24).reverse().map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    temperatura: convertTemperature(log.temperature),
    sensacao: convertTemperature(log.apparent_temperature || log.temperature),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Temperatura ao Longo do Tempo</CardTitle>
        <CardDescription>Últimas 24 leituras</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={temperatureChartConfig} className="h-[300px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillTemperatura" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="fillSensacao" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<TemperatureTooltip />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area 
              type="monotone" 
              dataKey="temperatura" 
              stroke="var(--chart-2)" 
              fill="url(#fillTemperatura)"
              stackId="a"
            />
            <Area 
              type="monotone" 
              dataKey="sensacao" 
              stroke="var(--chart-3)" 
              fill="url(#fillSensacao)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const humidityChartConfig = {
  umidade: {
    label: "Umidade",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export function HumidityBarChart({ logs }: WeatherChartsProps) {
  const data = logs.slice(0, 12).reverse().map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    umidade: log.humidity,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Umidade Relativa do Ar</CardTitle>
        <CardDescription>Últimas 12 leituras</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={humidityChartConfig} className="h-[300px] w-full">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={[0, 100]}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar 
              dataKey="umidade" 
              fill="var(--chart-3)" 
              radius={[8, 8, 0, 0]} 
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const windSpeedChartConfig = {
  vento: {
    label: "Velocidade",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

export function WindSpeedLineChart({ logs }: WeatherChartsProps) {
  const data = logs.slice(0, 20).reverse().map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    vento: log.wind_speed,
  })); 

  return (
    <Card>
      <CardHeader>
        <CardTitle>Velocidade do Vento</CardTitle>
        <CardDescription>Últimas 20 leituras</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={windSpeedChartConfig} className="h-[300px] w-full">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line 
              type="monotone" 
              dataKey="vento" 
              stroke="var(--chart-3)" 
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const weatherConditionsChartConfig = {
  ensolarado: { label: "Ensolarado", color: "hsl(var(--chart-1))" },
  nublado: { label: "Nublado", color: "hsl(var(--chart-2))" },
  chuvoso: { label: "Chuvoso", color: "hsl(var(--chart-3))" },
  tempestuoso: { label: "Tempestuoso", color: "hsl(var(--chart-4))" },
  nevado: { label: "Nevado", color: "hsl(var(--chart-5))" },
  outro: { label: "Outro", color: "hsl(var(--chart-6))" },
} satisfies ChartConfig;

export function WeatherConditionsPieChart({ logs }: WeatherChartsProps) {
  const weatherCodes = logs.reduce((acc, log) => {
    const code = log.weather_code || 0;
    const condition = getWeatherLabel(code);
    acc[condition] = (acc[condition] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const WEATHER_COLOR_MAP: Record<string, string> = {
    ensolarado: 'var(--chart-1)',
    nublado: 'var(--chart-2)',
    chuvoso: 'var(--chart-3)',
    tempestuoso: 'var(--chart-4)',
    nevado: 'var(--chart-5)',
    outro: 'var(--chart-6)',
  };

  const data = Object.entries(weatherCodes).map(([name, value]) => ({
    name,
    value,
    fill: WEATHER_COLOR_MAP[name.toLowerCase()] || 'var(--chart-6)',
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribuição de Condições Climáticas</CardTitle>
        <CardDescription>Baseado em {logs.length} leituras</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={weatherConditionsChartConfig} className="h-[300px] w-full">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const comfortChartConfig = {
  value: { label: "Score", color: "hsl(var(--chart-1))" },
  temperatura: { label: "Temperatura", color: "hsl(var(--chart-1))" },
  umidade: { label: "Umidade", color: "hsl(var(--chart-2))" },
  vento: { label: "Vento", color: "hsl(var(--chart-3))" },
} satisfies ChartConfig;

export function ComfortRadialChart({ logs }: WeatherChartsProps) {
  const latest = logs[0];
  if (!latest) return null;

  const tempScore = Math.max(0, Math.min(100, 100 - Math.abs(latest.temperature - 23) * 5)).toFixed(1);
  const humidityScore = Math.max(0, Math.min(100, 100 - Math.abs(latest.humidity - 50) * 2)).toFixed(1);
  const windScore = Math.max(0, Math.min(100, 100 - latest.wind_speed * 2)).toFixed(1);

  const data = [
    { name: 'temperatura', value: tempScore, fill: 'var(--chart-1)' },
    { name: 'umidade', value: humidityScore, fill: 'var(--chart-2)' },
    { name: 'vento', value: windScore, fill: 'var(--chart-3)' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score de Conforto por Fator</CardTitle>
        <CardDescription>Condições atuais</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={comfortChartConfig} className="h-[350px] w-full">
          <RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="70%" barSize={30} data={data}>
            <ChartTooltip content={<ChartTooltipContent />} />
            <RadialBar
              label={{ position: 'bottom', fill: '#fff' }}
              background
              dataKey="value"
            />
            <ChartLegend 
              content={<ChartLegendContent />} 
              iconSize={10} 
              layout="horizontal" 
              verticalAlign="bottom"
              align="center"
            />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const precipitationChartConfig = {
  precipitacao: {
    label: "Precipitação",
    color: "hsl(var(--chart-5))",
  },
  chuva: {
    label: "Chuva",
    color: "hsl(var(--chart-6))",
  },
} satisfies ChartConfig;

export function PrecipitationLineChart({ logs }: WeatherChartsProps) {
  const data = logs.slice(0, 24).reverse().map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    precipitacao: log.precipitation || 0,
    chuva: log.rain || 0,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Precipitação e Chuva</CardTitle>
        <CardDescription>Últimas 24 horas</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={precipitationChartConfig} className="h-[300px] w-full">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis 
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line 
              type="monotone" 
              dataKey="precipitacao" 
              stroke="var(--chart-2)" 
              strokeWidth={2}
            />
            <Line 
              type="monotone" 
              dataKey="chuva" 
              stroke="var(--chart-3)" 
              strokeWidth={2}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}