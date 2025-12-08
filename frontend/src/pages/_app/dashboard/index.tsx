import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import WeatherTable from "@/components/WeatherTable";
import DebugInsights from "@/components/DebugInsight";
import {
  getWeatherData,
  getWeatherInsights,
} from "@/services/weather.services";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CloudRain,
  Wind,
  Droplets,
  Thermometer,
  TrendingUp,
  AlertTriangle,
  Info,
  MapPin,
  Calendar,
} from "lucide-react";

export const Route = createFileRoute("/_app/dashboard/")({
  beforeLoad: () => {
    if (!localStorage.getItem("token")) {
      throw redirect({
        to: "/sign-in",
      });
    }
  },
  component: Dashboard,
});

export default function Dashboard() {
  const [weather, setWeather] = useState<any[]>([]);
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [weatherRes, insightsRes] = await Promise.all([
          getWeatherData(),
          getWeatherInsights("itupeva"),
        ]);

        console.log("🌤️ Dados meteorológicos:", weatherRes);
        console.log("🤖 Insights da IA:", insightsRes);

        setWeather(weatherRes);
        setInsights(insightsRes);
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
        setError("Erro ao carregar os dados. Tente novamente mais tarde.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-700">
            Carregando dados meteorológicos...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-orange-100">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="bg-red-50">
            <CardTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Erro ao Carregar
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="text-gray-700 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md font-medium"
            >
              Tentar Novamente
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!weather.length || !insights) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="pt-6 text-center">
            <CloudRain className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-lg text-gray-600">Nenhum dado disponível.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latest = weather[weather.length - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Dashboard de Clima
            </h1>
            <div className="flex items-center gap-4 mt-2 text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {latest.city || "Itupeva"}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  {new Date(latest.timestamp * 1000).toLocaleDateString(
                    "pt-BR"
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Cards principais - Design moderno com gradientes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-white text-lg">
                <Thermometer className="w-5 h-5" />
                Temperatura
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{latest.temperature}°C</div>
              <p className="text-sm opacity-90 mt-1">
                Sensação: {latest.sensation}°C
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-400 to-cyan-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-white text-lg">
                <Droplets className="w-5 h-5" />
                Umidade
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{latest.humidity}%</div>
              <p className="text-sm opacity-90 mt-1">Relativa do ar</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-white text-lg">
                <Wind className="w-5 h-5" />
                Vento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{latest.wind_speed}</div>
              <p className="text-sm opacity-90 mt-1">km/h</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-400 to-pink-500 text-white shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-white text-lg">
                <CloudRain className="w-5 h-5" />
                Condição
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">
                {latest.condition}
              </div>
              <p className="text-sm opacity-90 mt-1">Clima atual</p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos com design aprimorado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 border-b">
              <CardTitle className="flex items-center gap-2 text-gray-800">
                <TrendingUp className="w-5 h-5 text-orange-500" />
                Temperatura ao longo do tempo
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={280}>
                <RechartsLineChart data={weather}>
                  <defs>
                    <linearGradient
                      id="tempGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#f87171" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#f87171"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ fill: "#ef4444", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(t) =>
                      new Date(t * 1000).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    }
                    stroke="#64748b"
                  />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    labelFormatter={(t) =>
                      new Date(t * 1000).toLocaleString("pt-BR")
                    }
                    formatter={(value: number) => [`${value}°C`, "Temperatura"]}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b">
              <CardTitle className="flex items-center gap-2 text-gray-800">
                <Droplets className="w-5 h-5 text-blue-500" />
                Umidade ao longo do tempo
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={280}>
                <RechartsLineChart data={weather}>
                  <defs>
                    <linearGradient
                      id="humidityGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop
                        offset="95%"
                        stopColor="#3b82f6"
                        stopOpacity={0.1}
                      />
                    </linearGradient>
                  </defs>
                  <Line
                    type="monotone"
                    dataKey="humidity"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ fill: "#2563eb", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(t) =>
                      new Date(t * 1000).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    }
                    stroke="#64748b"
                  />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    labelFormatter={(t) =>
                      new Date(t * 1000).toLocaleString("pt-BR")
                    }
                    formatter={(value: number) => [`${value}%`, "Umidade"]}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tabela com design melhorado */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50 border-b">
            <CardTitle className="text-gray-800">
              📊 Registros Históricos
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <WeatherTable data={weather} />
          </CardContent>
        </Card>

        {/* DEBUG - Remova após verificar os dados */}
        {/* <DebugInsights data={insights} /> */}

        {/* Insights de IA - Design completamente renovado */}
        {(insights.alerts?.length > 0 || insights.classics?.length > 0) && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Insights de IA
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {insights.alerts?.map((alert: any, idx: number) => (
                <Card
                  key={`alert-${idx}`}
                  className="border-l-4 border-l-red-500 shadow-lg hover:shadow-xl transition-all"
                >
                  <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                    <CardTitle className="flex items-center gap-2 text-red-700">
                      <AlertTriangle className="w-5 h-5" />
                      {alert.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <p className="text-gray-700 leading-relaxed">
                      {alert.description}
                    </p>
                  </CardContent>
                </Card>
              ))}

              {insights.classics?.map((insight: any, idx: number) => (
                <Card
                  key={`classic-${idx}`}
                  className="border-l-4 border-l-blue-500 shadow-lg hover:shadow-xl transition-all"
                >
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <CardTitle className="flex items-center gap-2 text-blue-700">
                      <Info className="w-5 h-5" />
                      {insight.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <p className="text-gray-700 leading-relaxed">
                      {insight.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
