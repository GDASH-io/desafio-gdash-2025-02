import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useWeather } from "@/hooks/useWeather";
import { FileDown, FileSpreadsheet } from "lucide-react";

export default function WeatherTable() {
  const { logs } = useWeather();

  const exportCSV = () => {
    window.open("http://localhost:3000/api/weather/export/csv", "_blank");
  };

  const exportXLSX = () => {
    window.open("http://localhost:3000/api/weather/export/xlsx", "_blank");
  };

  return (
    <div className="space-y-4 mt-5">
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="border-purple-700 text-purple-800 hover:bg-purple-100 transition-all"
          onClick={exportCSV}
        >
          <FileDown className="w-4 h-4 mr-2" />
          Exportar CSV
        </Button>

        <Button
          variant="outline"
          className="border-purple-900 text-purple-900 hover:bg-purple-200 transition-all"
          onClick={exportXLSX}
        >
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Exportar XLSX
        </Button>
      </div>
     <div
      className="
        overflow-auto max-h-[480px]
        border rounded-xl shadow-md
        scrollbar-thin 
        scrollbar-thumb-purple-400/60 
        scrollbar-track-transparent
        scrollbar-thumb-rounded-full
      "
      >
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="bg-gray-100">
              {["Data/Hora", "Local", "Condição", "Temperatura", "Umidade"].map(
                (h) => (
                  <TableHead
                    key={h}
                    className="sticky top-0 bg-gray-100 z-10 font-semibold"
                  >
                    {h}
                  </TableHead>
                )
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {(logs || []).map((log: any, i: number) => (
              <TableRow
                key={log._id}
                className={`
                  transition-colors
                  hover:bg-gray-100
                  ${i % 2 === 0 ? "bg-white" : "bg-gray-50/60"}
                `}
              >
                <TableCell>
                  {new Date(log.timestamp).toLocaleString("pt-BR")}
                </TableCell>
                <TableCell className="font-medium">{log.city}</TableCell>
                <TableCell>{log.condition}</TableCell>
                <TableCell>{log.temperature}°C</TableCell>
                <TableCell>{log.humidity}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
