import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { weatherService, type WeatherLog, type Insights } from '../services/weather.service';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const Dashboard = () => {
  const [latest, setLatest] = useState<WeatherLog | null>(null);
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Atualizar a cada 30s
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [latestData, logsData, insightsData] = await Promise.all([
        weatherService.getLatest(),
        weatherService.getLogs(1, 20),
        weatherService.getInsights(),
      ]);
      setLatest(latestData);
      setLogs(logsData.data);
      setInsights(insightsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      await weatherService.exportCSV();
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
    }
  };

  const handleExportXLSX = async () => {
    try {
      await weatherService.exportXLSX();
    } catch (error) {
      console.error('Erro ao exportar XLSX:', error);
    }
  };

  if (loading) {
    return <div className="p-6">Carregando...</div>;
  }

  const chartData = logs.slice(0, 10).reverse().map((log) => ({
    data: new Date(log.timestamp).toLocaleDateString('pt-BR'),
    temperatura: log.temperatura,
    umidade: log.umidade,
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard de Clima</h1>
        <div className="space-x-2">
          <Button onClick={handleExportCSV} variant="outline">Exportar CSV</Button>
          <Button onClick={handleExportXLSX} variant="outline">Exportar XLSX</Button>
        </div>
      </div>

      {latest && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Temperatura</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{latest.temperatura}°C</div>
              <CardDescription>{latest.cidade}</CardDescription>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Umidade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{latest.umidade}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Vento</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{latest.velocidade_vento || 0} m/s</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Condição</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-semibold">{latest.condicao || 'N/A'}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {insights && (
        <Card>
          <CardHeader>
            <CardTitle>Insights de IA</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{insights?.insights_texto}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Temperatura Média</div>
                <div className="text-xl font-semibold">{insights?.resumo?.temperatura_media}°C</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Pontuação de Conforto</div>
                <div className="text-xl font-semibold">{insights?.conforto?.pontuacao}/100</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Classificação</div>
                <div className="text-xl font-semibold">{insights?.classificacao_clima}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Tendência</div>
                <div className="text-xl font-semibold">{insights?.resumo?.tendencia}</div>
              </div>
            </div>
            {insights?.alertas?.length > 0 && (
              <div className="mt-4">
                <div className="text-sm font-semibold mb-2">Alertas:</div>
                <ul className="list-disc list-inside space-y-1">
                  {insights?.alertas?.map((alerta, idx) => (
                    <li key={idx} className="text-sm text-orange-600">{alerta}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Temperatura e Umidade</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="temperatura" stroke="#8884d8" name="Temperatura (°C)" />
              <Line type="monotone" dataKey="umidade" stroke="#82ca9d" name="Umidade (%)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registros Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Data/Hora</th>
                  <th className="text-left p-2">Cidade</th>
                  <th className="text-left p-2">Temperatura</th>
                  <th className="text-left p-2">Umidade</th>
                  <th className="text-left p-2">Condição</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-b">
                    <td className="p-2">{new Date(log.timestamp).toLocaleString('pt-BR')}</td>
                    <td className="p-2">{log.cidade}</td>
                    <td className="p-2">{log.temperatura}°C</td>
                    <td className="p-2">{log.umidade}%</td>
                    <td className="p-2">{log.condicao || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

