import { Card, CardContent } from '@/components/ui/card';
import type { WeatherFilters } from '@/types';

interface FilterSummaryProps {
  filteredCount: number;
  filters: WeatherFilters;
}

export function FilterSummary({ filteredCount, filters }: FilterSummaryProps) {
  return (
    <Card className="mt-4">
      <CardContent className="p-4">
        <p className="text-sm text-gray-600">
          <strong>{filteredCount}</strong> registros
        </p>
        {filters.timeRange !== 'all' && (
          <p className="text-xs text-gray-500 mt-1">
            Período: {filters.timeRange}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
