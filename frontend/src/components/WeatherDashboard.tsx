import { useEffect, useState } from "react";
import {
  getInsights,
  getWeatherLogs,
  type WeatherInsight,
  type WeatherLog,
} from "../services/api";

import { useDebounce } from "../hooks/useDebounce";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { DashboardSidebar } from "./dashboard/DashboardSidebar";
import { HighlightsGrid } from "./dashboard/HighlightsGrid";
import { MainWeatherCard } from "./dashboard/MainWeatherCard";

export function WeatherDashboard() {
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insight, setInsight] = useState<WeatherInsight | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const debouncedSearch = useDebounce(searchQuery, 500);

  const fetchData = async (query: string) => {
    try {
      const [logsData, insightData] = await Promise.all([
        getWeatherLogs(query),
        getInsights(query),
      ]);
      setLogs(logsData);
      setInsight(insightData);
    } catch (error) {
      console.error("Erro na busca de telemetria", error);
    }
  };

  useEffect(() => {
    fetchData(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <div className="flex min-h-screen bg-[#0b1326] text-[#dae2fd]">
      <DashboardSidebar />

      <main className="flex-1 p-8 ml-[18rem]">
        <DashboardHeader
          title="Centro de Controle de Telemetria"
          statusLabel="Monitoramento Ativo"
          onSearchChange={(e) => setSearchQuery(e.target.value)}
          searchValue={searchQuery}
        />

        <div className="grid grid-cols-12 gap-6">
          <MainWeatherCard current={logs[0]} logs={logs} />
          <HighlightsGrid current={logs[0]} insight={insight} logs={logs} />
        </div>
      </main>
    </div>
  );
}
