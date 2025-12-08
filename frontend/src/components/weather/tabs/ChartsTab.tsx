import { 
  TemperatureAreaChart, 
  HumidityBarChart, 
  WindSpeedLineChart, 
  WeatherConditionsPieChart,
  ComfortRadialChart,
  PrecipitationLineChart
} from '../WeatherCharts';
import { WeatherFiltersPanel } from '../WeatherFilters';
import { FilterSummary } from '../FilterSummary';
import { NoDataMessage } from '../NoDataMessage';
import type { WeatherData, WeatherFilters } from '@/types';

interface ChartsTabProps {
  filteredLogs: WeatherData[];
  filters: WeatherFilters;
  onFilterChange: (filters: WeatherFilters) => void;
  onResetFilters: () => void;
}

export function ChartsTab({ 
  filteredLogs, 
  filters, 
  onFilterChange, 
  onResetFilters 
}: ChartsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <aside className="lg:col-span-1">
        <WeatherFiltersPanel 
          filters={filters}
          onFilterChange={onFilterChange}
          onReset={onResetFilters}
        />
        
        <FilterSummary filteredCount={filteredLogs.length} filters={filters} />
      </aside>

      <div className="lg:col-span-3 space-y-6">
        {filteredLogs.length > 0 ? (
          <>
            <TemperatureAreaChart logs={filteredLogs} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <HumidityBarChart logs={filteredLogs} />
              <WindSpeedLineChart logs={filteredLogs} />
            </div>
            <PrecipitationLineChart logs={filteredLogs} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <WeatherConditionsPieChart logs={filteredLogs} />
              <ComfortRadialChart logs={filteredLogs} />
            </div>
          </>
        ) : (
          <NoDataMessage onReset={onResetFilters} />
        )}
      </div>
    </div>
  );
}
