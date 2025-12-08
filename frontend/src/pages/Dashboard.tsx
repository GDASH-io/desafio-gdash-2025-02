import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import {
  LogOut, 
  CloudRain, 
  Thermometer, 
  Droplets, 
  Wind, 
  Activity,
  FileSpreadsheet,
  FileText,
  AlertCircle,
  Loader2
} from "lucide-react";

type WeatherLog = {
  _id: string;
  city: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  rainProbability: number;
  createdAt: string;
};

type WeatherInsights = {
  summary: string;
  avgTemp: number;
  avgHumidity: number;
  label: "ótimo" | "bom" | "alerta" | "crítico";
};

export default function Dashboard() {
  const navigate = useNavigate();
  
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [insights, setInsights] = useState<WeatherInsights | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);
      
      const [logRes, insightRes] = await Promise.all([
        api.get("/weather/logs"),
        api.get("/weather/insights"),
      ]);

      setLogs(logRes.data);
      setInsights(insightRes.data);
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar os dados climáticos. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  function handleDownload(type: 'csv' | 'xlsx') {
    const endpoint = type === 'csv' ? 'export.csv' : 'export.xlsx';
    window.open(`${api.defaults.baseURL}/weather/${endpoint}`, "_blank");
  }

  const formatValue = (val?: number, unit = "") => val ? `${val.toFixed(1)}${unit}` : "--";
  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(new Date(dateString));
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-gray-500 text-sm">Carregando dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50 text-gray-800 font-sans">
      <div className="max-w-7xl mx-auto">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Monitoramento Climático</h1>
            <p className="text-gray-500 text-sm mt-1">Acompanhe as métricas em tempo real</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-100 hover:text-red-600 transition-colors"
          >
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </header>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r flex items-center gap-3">
            <AlertCircle className="text-red-500" />
            <p className="text-red-700">{error}</p>
            <button onClick={loadData} className="ml-auto text-sm underline text-red-700 hover:text-red-900">
              Tentar novamente
            </button>
          </div>
        )}

        {insights && (
          <>
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg mb-8 text-white">
              <div className="flex items-start gap-3">
                <Activity className="mt-1 opacity-80" />
                <div>
                  <h2 className="text-lg font-semibold mb-1">Resumo da Análise</h2>
                  <p className="opacity-90 leading-relaxed">{insights.summary}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card 
                title="Temperatura Média" 
                value={formatValue(insights.avgTemp, "°C")} 
                icon={<Thermometer className="text-orange-500" />} 
              />
              <Card 
                title="Umidade Média" 
                value={formatValue(insights.avgHumidity, "%")} 
                icon={<Droplets className="text-blue-500" />} 
              />
              <Card 
                title="Classificação Geral" 
                value={insights.label || "--"} 
                icon={<Activity className="text-purple-500" />} 
                isLabel
              />
            </div>
          </>
        )}

        {/* Actions Bar */}
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <h3 className="text-xl font-bold text-gray-800">Histórico de Registros</h3>
          <div className="flex gap-3">
            <ExportButton 
              onClick={() => handleDownload('csv')} 
              label="CSV" 
              icon={<FileText size={16} />} 
              color="green" 
            />
            <ExportButton 
              onClick={() => handleDownload('xlsx')} 
              label="Excel" 
              icon={<FileSpreadsheet size={16} />} 
              color="emerald" 
            />
          </div>
        </div>

        {/* Table Container - Responsive */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">Data e Hora</th>
                  <th className="p-4 font-semibold">Localização</th>
                  <th className="p-4 font-semibold">Temp.</th>
                  <th className="p-4 font-semibold">Umidade</th>
                  <th className="p-4 font-semibold">Vento (km/h)</th>
                  <th className="p-4 font-semibold">Chuva</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm text-gray-600 font-medium">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="p-4 text-gray-800">{log.city}</td>
                      <td className="p-4 font-medium text-gray-800">
                        <span className={log.temperature > 30 ? "text-orange-600" : ""}>
                          {log.temperature}°C
                        </span>
                      </td>
                      <td className="p-4 text-gray-600">{log.humidity}%</td>
                      <td className="p-4 text-gray-600 flex items-center gap-1">
                        <Wind size={14} className="text-gray-400" /> {log.windSpeed}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <CloudRain size={14} className={log.rainProbability > 50 ? "text-blue-500" : "text-gray-300"} />
                          <span className={log.rainProbability > 50 ? "font-bold text-blue-600" : "text-gray-600"}>
                            {log.rainProbability}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub-components para limpar o código principal
function Card({ title, value, icon, isLabel = false }: { title: string, value: string | number, icon: React.ReactNode, isLabel?: boolean }) {
  return (
    <div className="bg-white p-5 shadow-sm border border-gray-100 rounded-xl flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
        <p className={`text-2xl font-bold ${isLabel ? 'capitalize text-gray-800' : 'text-gray-900'}`}>
          {value}
        </p>
      </div>
      <div className="p-3 bg-gray-50 rounded-full">{icon}</div>
    </div>
  );
}

function ExportButton({ onClick, label, icon }: { onClick: () => void, label: string, icon: React.ReactNode, color: string }) {
  const baseClass = "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm active:scale-95";
  const colorClass = label === 'CSV' 
    ? "bg-green-600 text-white hover:bg-green-700" 
    : "bg-emerald-700 text-white hover:bg-emerald-800";

  return (
    <button onClick={onClick} className={`${baseClass} ${colorClass}`}>
      {icon} {label}
    </button>
  );
}