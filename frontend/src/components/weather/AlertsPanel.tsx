import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface AlertsPanelProps {
  alerts: string[];
}

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  if (alerts.length === 0) return null;

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-orange-500" />
          Alertas
        </h3>
        <div className="space-y-2">
          {alerts.map((alert, i) => (
            <div key={i} className="p-2 bg-orange-50 rounded-md text-sm text-gray-700">
              {alert}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
