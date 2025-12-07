import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface WeatherCardProps {
  title: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  description?: string;
  trend?: 'up' | 'down' | 'stable';
}

export function WeatherCard({
  title,
  value,
  unit,
  icon: Icon,
  description,
  trend,
}: WeatherCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {value}
          {unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className="flex items-center mt-2">
            {trend === 'up' && (
              <span className="text-xs text-green-600">↑ Aumentando</span>
            )}
            {trend === 'down' && (
              <span className="text-xs text-blue-600">↓ Diminuindo</span>
            )}
            {trend === 'stable' && (
              <span className="text-xs text-gray-600">→ Estável</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

