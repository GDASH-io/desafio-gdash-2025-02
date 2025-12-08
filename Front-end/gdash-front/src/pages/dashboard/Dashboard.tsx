import { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { buscarCity, buscarDashboard } from "../../services/Api";
import type { Dashboard } from "../../model/Dashboard";
import { Users, CloudSun } from "lucide-react";
import { TemperatureChart } from "../../components/dashboard/TemperatureChart";
import { LastWeatherCard } from "../../components/dashboard/LastWeatherCard";
import { CardDashboard } from "../../components/dashboard/CardDashboard";
import type WeatherLogDto from "../../model/WeatherLogDto";
import { ExportButton } from "../../components/buttons/Button";
import { exportCSV, exportXLSX } from "../../services/ExportService";
import { DashboardLoader } from "../../components/dashboard/loader/DashboardLoader";

export default function Dashboard() {
  const { usuario } = useContext(AuthContext);
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  const [city, setCity] = useState("");
  const [cityWeather, setCityWeather] = useState<WeatherLogDto | null>(null);

  // fetchDashboard agora retorna o objeto Dashboard e atualiza state a partir dele
  const fetchDashboard = useCallback(async (): Promise<Dashboard | null> => {
    if (!usuario?.token) return null;
    try {
      setLoading(true);
      const dashboard = await buscarDashboard(usuario.token);
      setData(dashboard);
      return dashboard;
    } catch (err) {
      console.error("Erro ao carregar dashboard", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [usuario?.token]);

  useEffect(() => {
    if (!usuario?.token) return;
    void fetchDashboard();
  }, [usuario?.token, fetchDashboard]);

const handleBuscarCity = async () => {
  if (!city) return;

  const result = await buscarCity(setCityWeather, city, usuario?.token || "");

  console.log("RESPOSTA DA API:", result);

  setCity("");

  await fetchDashboard();
};

  if (loading) {
    return <DashboardLoader />;
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#1E293B] p-10">
      {/* Topo: título e input/btn */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Digite a cidade"
            className="border p-2 rounded-md w-full sm:w-64"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button
            onClick={handleBuscarCity}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md"
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
  <CardDashboard
    title="Usuários Totais"
    value={data?.totalUsers ?? 0}
    icon={<Users size={38} className="text-orange-400" />}
  />
  <CardDashboard
    title="Requisições Climáticas"
    value={data?.totalWeatherRequests ?? 0}
    icon={<CloudSun size={38} className="text-orange-400" />}
  />
  <LastWeatherCard data={cityWeather || data?.lastWeather} />
</div>

      {/* Gráfico de temperatura */}
      <div className="mt-8">
        <TemperatureChart lastWeather={cityWeather || data?.lastWeather} token={usuario?.token!} />
      </div>

      {/* Botões de exportação */}
      <div className="mt-6 flex flex-col sm:flex-row gap-4">
        <ExportButton label="Exportar CSV" onClick={() => exportCSV(usuario?.token || "")} color="blue" />
        <ExportButton label="Exportar XLSX" onClick={() => exportXLSX(usuario?.token || "")} color="orange" />
      </div>
    </div>
  );
}
