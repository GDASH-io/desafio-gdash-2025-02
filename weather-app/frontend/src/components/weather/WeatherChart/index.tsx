import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { WeatherLog } from '@/@types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface WeatherChartProps {
  data: WeatherLog[]
}

export default function WeatherChart({ data }: WeatherChartProps) {
  const chartData = data
    .slice(0, 10)
    .reverse()
    .map((log) => ({
      time: new Date(log.timestamp).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      temperatura: log.temperature,
      umidade: log.humidity,
    }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-black">
          Histórico - Últimas 10 Leituras
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="time"
              className="text-sm"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis
              className="text-sm"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="temperatura"
              stroke="hsl(var(--chart-1))"
              strokeWidth={3}
              name="Temperatura (°C)"
              dot={{ fill: 'hsl(var(--chart-1))', r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="umidade"
              stroke="hsl(var(--chart-2))"
              strokeWidth={3}
              name="Umidade (%)"
              dot={{ fill: 'hsl(var(--chart-2))', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
