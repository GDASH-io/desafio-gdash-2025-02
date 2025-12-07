import { Button } from "@/components/ui/button";
import { Download, LogOut } from "lucide-react";

interface DashboardHeaderProps {
  userName?: string;
  cityName?: string;
  onDownload: (type: "csv" | "xlsx") => void;
  onSignOut: () => void;
}

export function DashboardHeader({
  userName,
  cityName,
  onDownload,
  onSignOut,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard Climático
        </h1>
        <p className="text-slate-500">
          Bem-vindo, {userName || "Usuário"}. Monitorando {cityName || "..."}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => onDownload("csv")}>
          <Download className="mr-2 h-4 w-4" /> CSV
        </Button>
        <Button variant="outline" onClick={() => onDownload("xlsx")}>
          <Download className="mr-2 h-4 w-4" /> Excel
        </Button>
        <Button variant="destructive" onClick={onSignOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sair
        </Button>
      </div>
    </header>
  );
}
