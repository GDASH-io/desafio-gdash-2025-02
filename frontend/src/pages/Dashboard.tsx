import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listWeatherLogs } from "@/services/weather";
import { useQuery } from "@tanstack/react-query";
import {
  Brain,
  Cloudy,
  Droplets,
  MapPin,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const Dashboard = () => {
  const { data } = useQuery({
    queryKey: [""],
    queryFn: listWeatherLogs,
    initialData: {
      indicators: {},
      storesByMonth: [],
    },
  });

  const lastData = data.reduce((latest, item) => {
    return new Date(item.createdAt) > new Date(latest.createdAt)
      ? item
      : latest;
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Cidade</CardTitle>
            <MapPin size={18} />
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {lastData?.city} - {lastData?.country}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Umidade</CardTitle>
            <Droplets size={18} />
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {lastData?.humidity}%
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Condição</CardTitle>
            <Cloudy size={18} />
          </CardHeader>
          <CardContent className="text-xl font-bold capitalize">
            {lastData?.skyCondition}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Temperatura</CardTitle>
            <Thermometer size={18} />
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {lastData?.temperature}°C
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Vento</CardTitle>
            <Wind size={18} />
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {lastData?.windSpeed} m/s
          </CardContent>
        </Card>

        <Card className="col-span-1 xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Insight da IA</CardTitle>
            <Brain size={18} />
          </CardHeader>
          <CardContent className="text-sm leading-relaxed">
            {lastData?.insight}
          </CardContent>
        </Card>
      </div>

      {/* ========== TABELA COMPLETA ========== */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Condições Climáticas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Cidade</TableHead>
                <TableHead>País</TableHead>
                <TableHead>Umidade</TableHead>
                <TableHead>Condição</TableHead>
                <TableHead>Temp (°C)</TableHead>
                <TableHead>Vento (m/s)</TableHead>
                <TableHead>Insight</TableHead>
                <TableHead>Created At</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data?.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>{item.city}</TableCell>
                  <TableCell>{item.country}</TableCell>
                  <TableCell>{item.humidity}%</TableCell>
                  <TableCell className="capitalize">
                    {item.skyCondition}
                  </TableCell>
                  <TableCell>{item.temperature}</TableCell>
                  <TableCell>{item.windSpeed}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {item.insight}
                  </TableCell>
                  <TableCell>
                    {new Date(item.createdAt).toLocaleString("pt-BR")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
