import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  exportWheatherData,
  type getWheatherDataList,
} from "@/services/wheatherService";
import { Download } from "lucide-react";

export function TableWheatherData({ data }: { data: getWheatherDataList[] }) {
  return (
    <>
      <div className="flex justify-between items-center mb-4 p-4">
        <h1 className="text-lg font-semibold">Dados climáticos</h1>

        <button
          onClick={exportWheatherData}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Download className="w-4 h-4" />
          Exportar CSV
        </button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {Object.keys(data[0]).map((header) => (
              <TableHead key={header} className="capitalize text-center">
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item, index) => (
            <TableRow className="text-center" key={index}>
              {Object.values(item).map((value, idx) => (
                <TableCell key={idx}>{String(value)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
