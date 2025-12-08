import { Card, CardContent } from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { WeatherLog, PaginationInfo } from '@/types';
import { getWeatherDescription } from '@/utils/weather';
import { useTemperature } from '@/contexts/TemperatureContext';

interface WeatherHistoryTableProps {
  logs: WeatherLog[];
  pagination?: PaginationInfo;
  onPageChange?: (page: number) => void;
}

export function WeatherHistoryTable({ logs, pagination, onPageChange }: WeatherHistoryTableProps) {
  const { formatTemperature } = useTemperature();

  const renderPaginationItems = () => {
    if (!pagination) return null;

    const { currentPage, totalPages } = pagination;
    const items = [];

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
      items.push(
        <PaginationItem key="page-1">
          <PaginationLink onClick={() => onPageChange?.(1)}>1</PaginationLink>
        </PaginationItem>
      );
      if (startPage > 2) {
        items.push(
          <PaginationItem key="ellipsis-start">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={`page-${i}`}>
          <PaginationLink
            onClick={() => onPageChange?.(i)}
            isActive={i === currentPage}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(
          <PaginationItem key="ellipsis-end">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
      items.push(
        <PaginationItem key={`page-${totalPages}`}>
          <PaginationLink onClick={() => onPageChange?.(totalPages)}>
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-4 md:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico de Coletas</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Temp.</TableHead>
                <TableHead>Umidade</TableHead>
                <TableHead>Vento</TableHead>
                <TableHead>Condição</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 h-24">
                    Nenhum registro encontrado
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => {
                  const logWeather = getWeatherDescription(log.weather_code);
                  const logTime = new Date(log.timestamp);
                  return (
                    <TableRow key={log._id}>
                      <TableCell>
                        {logTime.toLocaleDateString('pt-BR')} {logTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="font-semibold">{formatTemperature(log.temperature)}</TableCell>
                      <TableCell>{log.humidity.toFixed(0)}%</TableCell>
                      <TableCell>{log.wind_speed.toFixed(1)} km/h</TableCell>
                      <TableCell>{logWeather.label}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        
        {pagination && (
          <div className="mt-6 flex-1">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => pagination.hasPreviousPage && onPageChange?.(pagination.currentPage - 1)}
                    className={!pagination.hasPreviousPage ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>

                {renderPaginationItems()}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => pagination.hasNextPage && onPageChange?.(pagination.currentPage + 1)}
                    className={!pagination.hasNextPage ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>

            <div className="text-center text-sm text-gray-600 mt-3">
              Mostrando {logs.length > 0 ? ((pagination.currentPage - 1) * pagination.itemsPerPage) + 1 : 0} a{' '}
              {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} de{' '}
              {pagination.totalItems} registros
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
