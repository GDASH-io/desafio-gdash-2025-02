import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type WeatherRecord = {
  timestamp: string;
  city: string;
  condition: string;
  temperature: number;
  humidity: number;
};

type Props = { data: WeatherRecord[] };

export default function WeatherTable({ data }: Props) {
  if (!data || data.length === 0) return <p>Nenhum registro disponível</p>;
  const timestampconvert = (timestamp) => {
    const date = new Date(timestamp);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()} ${date.getHours()}:${date.getMinutes()}`;
  };
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data/Hora</TableHead>
          <TableHead>Local</TableHead>
          <TableHead>Condição</TableHead>
          <TableHead>Temperatura</TableHead>
          <TableHead>Umidade</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, idx) => (
          <TableRow key={idx}>
            <TableCell>{timestampconvert(row.timestamp)}</TableCell>
            <TableCell>{row.city}</TableCell>
            <TableCell>{row.condition}</TableCell>
            <TableCell>{row.temperature}°C</TableCell>
            <TableCell>{row.humidity}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
