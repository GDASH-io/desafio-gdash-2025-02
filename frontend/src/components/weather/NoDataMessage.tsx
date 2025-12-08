import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3 } from 'lucide-react';

interface NoDataMessageProps {
  onReset: () => void;
}

export function NoDataMessage({ onReset }: NoDataMessageProps) {
  return (
    <Card>
      <CardContent className="p-12 text-center">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Nenhum dado disponível para os filtros selecionados</p>
        <Button onClick={onReset} variant="outline" className="mt-4">
          Limpar Filtros
        </Button>
      </CardContent>
    </Card>
  );
}
