import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, Filter, RefreshCw } from 'lucide-react';
import type { WeatherFilters } from '@/types';
import { 
  TIME_RANGE_OPTIONS, 
  SORT_OPTIONS, 
  WEATHER_CONDITION_OPTIONS 
} from '@/constants';

interface WeatherFiltersProps {
  filters: WeatherFilters;
  onFilterChange: (filters: WeatherFilters) => void;
  onReset: () => void;
}

export function WeatherFiltersPanel({ filters, onFilterChange, onReset }: WeatherFiltersProps) {
  const handleTimeRangeChange = (value: string) => {
    onFilterChange({ ...filters, timeRange: value as WeatherFilters['timeRange'] });
  };

  const handleSortByChange = (value: string) => {
    onFilterChange({ ...filters, sortBy: value as WeatherFilters['sortBy'] });
  };

  const handleWeatherConditionChange = (value: string) => {
    onFilterChange({ ...filters, weatherCondition: value as WeatherFilters['weatherCondition'] });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Filtros
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="timeRange" className="text-sm flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" />
            Período
          </Label>
          <Select value={filters.timeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger id="timeRange">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIME_RANGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sortBy" className="text-sm">Ordenar por</Label>
          <Select value={filters.sortBy} onValueChange={handleSortByChange}>
            <SelectTrigger id="sortBy">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="condition" className="text-sm">Condição Climática</Label>
          <Select value={filters.weatherCondition} onValueChange={handleWeatherConditionChange}>
            <SelectTrigger id="condition">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WEATHER_CONDITION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={onReset} 
          variant="outline"  
          className="w-full"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Limpar Filtros
        </Button>
      </CardContent>
    </Card>
  );
}