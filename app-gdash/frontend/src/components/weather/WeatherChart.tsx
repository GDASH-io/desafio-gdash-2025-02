import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { WeatherLog } from '@/services/weather/weather.schema';
import { format } from 'date-fns';

interface WeatherChartProps {
  data: WeatherLog[];
  dataKey: 'temperature' | 'humidity' | 'rain';
  title: string;
  color: string;
  unit?: string;
}

export function WeatherChart({
  data,
  dataKey,
  title,
  color,
  unit,
}: WeatherChartProps) {
  const chartData = data
    .slice()
    .reverse()
    .map((log) => ({
      time: format(new Date(log.timestamp), 'HH:mm'),
      date: format(new Date(log.timestamp), 'dd/MM'),
      value: parseFloat(log[dataKey]),
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 12 }}
              label={{
                value: unit || '',
                angle: -90,
                position: 'insideLeft',
              }}
            />
            <Tooltip
              formatter={(value: number) => [`${value}${unit || ''}`, title]}
              labelFormatter={(label) => `Horário: ${label}`}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name={title}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

