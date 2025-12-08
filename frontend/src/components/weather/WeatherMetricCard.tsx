import { Card, CardContent } from '@/components/ui/card';
import { type LucideIcon } from 'lucide-react';

interface WeatherMetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit?: string;
}

export function WeatherMetricCard({ icon: Icon, label, value, unit = '' }: WeatherMetricCardProps) {
  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-3 md:p-4">
        <div className="flex flex-row items-center justify-between md:flex-col md:items-start gap-2">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-gray-500" />
            <span className="text-xs md:text-sm text-gray-600 font-medium">{label}</span>
          </div>
          <div className="text-right md:text-left">
            <p className="text-lg md:text-xl font-bold text-gray-900 leading-none">
              {value}
              <span className="text-sm md:text-base text-gray-600 ml-1">{unit}</span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
