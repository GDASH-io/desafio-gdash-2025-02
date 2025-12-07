import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { InsightData, WeatherLog } from "./lib/types";
import { api } from "@/services/service";
import { DashboardHeader } from "./components/DashboardHeader";
import { WeatherKPIs } from "./components/WeatherStatus";
import { TemperatureChart } from "./components/TemperatureChart";
import { AIInsightCard } from "./components/AIInsightCard";
import { RecentLogsTable } from "./components/RecentLogsTable";

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [weatherData, setWeatherData] = useState<WeatherLog[]>([]);
  const [insight, setInsight] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [weatherRes, insightRes] = await Promise.all([
          api.get("/weather"),
          api.get("/insights"),
        ]);
        setWeatherData(weatherRes.data);
        setInsight(insightRes.data);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  async function handleDownload(type: "csv" | "xlsx") {
    try {
      const response = await api.get(`/weather/export/${type}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `relatorio_clima.${type}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Erro no download:", error);
      alert("Falha ao baixar arquivo.");
    }
  }

  const current = weatherData[0];

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <DashboardHeader
        userName={user?.name}
        cityName={current?.city}
        onDownload={handleDownload}
        onSignOut={signOut}
      />

      <WeatherKPIs current={current} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <TemperatureChart data={weatherData} loading={loading} />

        <AIInsightCard insight={insight} loading={loading} />
      </div>

      <RecentLogsTable data={weatherData} />
    </div>
  );
}
