import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface ExportPanelProps {
  onExportCSV: () => void;
  onExportXLSX: () => void;
  isExporting: boolean;
}

export function ExportPanel({ onExportCSV, onExportXLSX, isExporting }: ExportPanelProps) {
  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Exportar Dados</h3>
        <div className="space-y-2">
          <Button 
            onClick={onExportCSV} 
            disabled={isExporting}
            variant="outline" 
            size="sm" 
            className="w-full h-11 justify-start"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
          <Button 
            onClick={onExportXLSX}
            disabled={isExporting}
            variant="outline" 
            size="sm" 
            className="w-full h-11 justify-start"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar XLSX
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
