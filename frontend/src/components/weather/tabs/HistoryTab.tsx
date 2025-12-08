import { useState, useEffect } from 'react';
import { WeatherFiltersPanel } from '../WeatherFilters';
import { WeatherHistoryTable } from '../WeatherHistoryTable';
import { LoadingState } from '@/components/shared';
import { useWeatherLogs } from '@/hooks/useWeatherQueries';
import { filterWeatherLogs } from '@/helpers';
import type { WeatherFilters } from '@/types';

interface HistoryTabProps {
  filters: WeatherFilters;
  onFilterChange: (filters: WeatherFilters) => void;
  onResetFilters: () => void;
}

export function HistoryTab({ 
  filters, 
  onFilterChange, 
  onResetFilters 
}: HistoryTabProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: allLogs, isLoading } = useWeatherLogs(1000);

  const filteredLogs = allLogs ? filterWeatherLogs(allLogs, filters) : [];

  const totalItems = filteredLogs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

  const pagination = {
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };

  useEffect(() => {
    if (currentPage !== 1) {
       
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.timeRange, filters.sortBy, filters.weatherCondition]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return <LoadingState message="Carregando histórico..." />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <aside className="lg:col-span-1">
        <WeatherFiltersPanel 
          filters={filters}
          onFilterChange={onFilterChange}
          onReset={onResetFilters}
        />
      </aside>
      
      <div className="lg:col-span-3">
        <WeatherHistoryTable 
          logs={paginatedLogs}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}