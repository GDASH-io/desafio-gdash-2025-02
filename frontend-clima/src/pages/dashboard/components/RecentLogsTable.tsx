import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import type { WeatherLog } from "../lib/types";

interface RecentLogsTableProps {
  data: WeatherLog[];
}

export function RecentLogsTable({ data }: RecentLogsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Registros Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Cidade</TableHead>
              <TableHead>Temperatura</TableHead>
              <TableHead>Umidade</TableHead>
              <TableHead>Vento</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.slice(0, 5).map((log) => (
              <TableRow key={log._id}>
                <TableCell>
                  {format(new Date(log.timestamp * 1000), "dd/MM/yyyy HH:mm")}
                </TableCell>
                <TableCell>{log.city}</TableCell>
                <TableCell>{log.temp}°C</TableCell>
                <TableCell>{log.humidity}%</TableCell>
                <TableCell>{log.wind_speed} m/s</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
