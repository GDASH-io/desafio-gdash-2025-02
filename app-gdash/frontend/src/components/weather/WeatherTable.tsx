import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { WeatherLog } from '@/services/weather/weather.schema';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface WeatherTableProps {
  data: WeatherLog[];
}

const getConditionBadge = (condition?: string) => {
  if (!condition) return <Badge variant="outline">N/A</Badge>;
  
  const lowerCondition = condition.toLowerCase();
  if (lowerCondition.includes('sol') || lowerCondition.includes('clear')) {
    return <Badge className="bg-yellow-500">Ensolarado</Badge>;
  }
  if (lowerCondition.includes('nuvem') || lowerCondition.includes('cloud')) {
    return <Badge className="bg-gray-500">Nublado</Badge>;
  }
  if (lowerCondition.includes('chuva') || lowerCondition.includes('rain')) {
    return <Badge className="bg-blue-500">Chuvoso</Badge>;
  }
  return <Badge variant="outline">{condition}</Badge>;
};

export function WeatherTable({ data }: WeatherTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registros de Clima</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Condição</TableHead>
              <TableHead>Temperatura</TableHead>
              <TableHead>Umidade</TableHead>
              <TableHead>Velocidade do Vento</TableHead>
              <TableHead>Chuva</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  Nenhum registro encontrado
                </TableCell>
              </TableRow>
            ) : (
              data.map((log) => (
                <TableRow key={log._id}>
                  <TableCell>
                    {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm')}
                  </TableCell>
                  <TableCell>{getConditionBadge(log.condition)}</TableCell>
                  <TableCell>{log.temperature}</TableCell>
                  <TableCell>{log.humidity}</TableCell>
                  <TableCell>{log.windSpeed}</TableCell>
                  <TableCell>{log.rain}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

