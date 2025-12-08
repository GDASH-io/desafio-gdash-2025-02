import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import TemperatureChart from "@/charts/TemperatureChart";
import RainChart from "@/charts/RainChart";

interface Props {
  loading: boolean;
  logs: any[];
}

export default function WeatherCharts({ loading, logs }: Props) {
  return (
    <div className="w-full grid gap-6 grid-cols-1 md:grid-cols-2">

      <Card className="bg-purple-900 text-white shadow-lg p-4">
        <CardHeader>
          <CardTitle>Temperatura ao longo do tempo</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <p>Carregando...</p> : <TemperatureChart data={logs} />}
        </CardContent>
      </Card>

      <Card className="bg-purple-900 text-white shadow-lg p-4">
        <CardHeader>
          <CardTitle>Probabilidade de Chuva</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <p>Carregando...</p> : <RainChart data={logs} />}
        </CardContent>
      </Card>

    </div>
  );
}
