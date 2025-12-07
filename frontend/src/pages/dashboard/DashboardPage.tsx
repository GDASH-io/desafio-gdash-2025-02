import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Thermometer, Droplets, CloudRain, Sparkles } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import type { WeatherLog } from '@/types';

interface WeatherStats {
  avgTemperature: number;
  avgHumidity: number;
  totalLogs: number;
  recentLogs: WeatherLog[];
}

export function DashboardPage() {
  const [stats, setStats] = useState<WeatherStats>({
    avgTemperature: 0,
    avgHumidity: 0,
    totalLogs: 0,
    recentLogs: [],
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/api/weather/logs', {
        params: { page: 1, limit: 20 },
      });

      const logs: WeatherLog[] = response.data.data || [];

      const avgTemp = logs.length > 0
        ? logs.reduce((sum, log) => sum + log.temperature_c, 0) / logs.length
        : 0;

      const avgHum = logs.length > 0
        ? logs.reduce((sum, log) => sum + log.humidity_pct, 0) / logs.length
        : 0;

      setStats({
        avgTemperature: avgTemp,
        avgHumidity: avgHum,
        totalLogs: response.data.data.length || 0,
        recentLogs: logs.slice(0, 10),
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  const handleGenerateInsight = async () => {
    setIsGenerating(true);
    try {
      await api.post('/api/weather/insights');
      toast({
        title: 'Success',
        description: 'Weather insight generated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate insight',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const chartData = stats.recentLogs.map((log) => ({
    time: new Date(log.timestamp).toLocaleTimeString(),
    temperature: log.temperature_c,
    humidity: log.humidity_pct,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <Button onClick={handleGenerateInsight} disabled={isGenerating}>
          <Sparkles className="mr-2 h-4 w-4" />
          {isGenerating ? 'Generating...' : 'Generate Insight Now'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgTemperature.toFixed(1)}°C</div>
            <p className="text-xs text-muted-foreground">Last 20 readings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Humidity</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgHumidity.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Last 20 readings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <CloudRain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLogs}</div>
            <p className="text-xs text-muted-foreground">Weather records</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Temperature Trend</CardTitle>
          <CardDescription>Recent temperature readings over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Temperature (°C)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
