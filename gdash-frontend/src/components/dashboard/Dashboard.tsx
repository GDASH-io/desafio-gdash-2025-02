import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Download, AlertCircle, CheckCircle, TrendingUp, Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import type { DataWeatherProps } from "@/types/types";
import { getWeatherDescription } from "@/lib/weather";

interface WeatherRecord {
  id: string;
  date: string;
  time: string;
  location: string;
  condition: string;
  temperature: number;
  humidity: number;
}

export default function Dashboard({
  allWeatherData,
}: {
  allWeatherData: DataWeatherProps[];
}) {

 
  //   const [isLoading, setIsLoading] = useState(false);
  const dateNow = new Date().toLocaleDateString("en-CA");
  const weatherDay =
    allWeatherData &&
    allWeatherData?.filter(
      (data) => String(data.createdAt).split("T")[0] === dateNow
    )[0];

  const weatherDayRecords = allWeatherData?.map((data) => {
    return {
      id: data._id,
      date: String(data.createdAt).split("T")[0],
      time: String(data.createdAt).split("T")[1].split(".")[0],
      location: data.location,
      condition: getWeatherDescription(data.weatherCode!),
      temperature: data.temp_c,
      humidity: data.humidity!,
    };
  });
  const tempAlongDay = allWeatherData.map((data) => {
    return {
      id: data._id,
      time:
        String(data.createdAt).split("T")[1].split(".")[0].split(":")[0] +
        ":" +
        String(data.createdAt).split("T")[1].split(".")[0].split(":")[1],
      temp: data.temp_c,
      humidity: data.humidity!,
    };
  });
  const [weatherData] = useState<DataWeatherProps>({
    _id: weatherDay?._id,
    createdAt: weatherDay?.createdAt,
    updatedAt: weatherDay?.updatedAt,
    __v: weatherDay?.__v,
    source: weatherDay?.source,
    temp_c: weatherDay?.temp_c,
    humidity: weatherDay?.humidity,
    windSpeed: weatherDay?.windSpeed,
    location: weatherDay?.location,
    weatherCode: weatherDay?.weatherCode,
  });

  const [records] = useState<WeatherRecord[]>(weatherDayRecords);

  // const rainProbabilityData = JSON.parse(weatherDay?.precipitationProbabilityHourly!).time
  const rainProbabilityData = [
    { time: "06:00", probability: 10 },
    { time: "09:00", probability: 15 },
    { time: "12:00", probability: 5 },
    { time: "15:00", probability: 2 },
    { time: "18:00", probability: 20 },
    { time: "21:00", probability: 35 },
  ];

  const handleExportCSV = () => {
    const csv = [
      ["Data", "Hora", "Local", "Condição", "Temperatura (°C)", "Umidade (%)"],
      ...records.map((r) => [
        r.date,
        r.time,
        r.location,
        r.condition,
        r.temperature,
        r.humidity,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weather-records-${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
  };

  const handleExportXLSX = () => {
    const data = records
      .map(
        (r) =>
          `${r.date}\t${r.time}\t${r.location}\t${r.condition}\t${r.temperature}\t${r.humidity}`
      )
      .join("\n");

    const header =
      "Data\tHora\tLocal\tCondição\tTemperatura (°C)\tUmidade (%)\n";
    const content = header + data;

    const blob = new Blob([content], { type: "application/vnd.ms-excel" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weather-records-${
      new Date().toISOString().split("T")[0]
    }.xlsx`;
    a.click();
  };
  return (
    <div className="space-y-6">
     
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Temperatura</p>
                <p className="text-4xl font-bold text-white mt-2">
                  {weatherData.temp_c}°C
                </p>
              </div>
              <div className="text-5xl">🌡️</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Umidade</p>
                <p className="text-4xl font-bold text-white mt-2">
                  {weatherData.humidity}%
                </p>
              </div>
              <div className="text-5xl">💧</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Vento</p>
                <p className="text-4xl font-bold text-white mt-2">
                  {weatherData.windSpeed} km/h
                </p>
              </div>
              <div className="text-5xl">💨</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Condição</p>
                <p className="text-lg font-bold text-white mt-2 truncate">
                  {getWeatherDescription(weatherData.weatherCode!)}
                </p>
              </div>
              <div className="text-5xl">⛅</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white">
              Temperatura ao Longo do Dia
            </CardTitle>
            <CardDescription>Previsão de temperatura (°C)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={tempAlongDay}
                  margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(168, 85, 247, 0.2)"
                  />
                  <XAxis dataKey="time" stroke="rgba(100, 116, 139, 0.5)" />
                  <YAxis stroke="rgba(100, 116, 139, 0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.8)",
                      border: "1px solid rgba(168, 85, 247, 0.3)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="#a855f7"
                    strokeWidth={2}
                    dot={{ fill: "#a855f7", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white">Probabilidade de Chuva</CardTitle>
            <CardDescription>
              Previsão para as próximas horas (%)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rainProbabilityData}
                  margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(168, 85, 247, 0.2)"
                  />
                  <XAxis dataKey="time" stroke="rgba(100, 116, 139, 0.5)" />
                  <YAxis stroke="rgba(100, 116, 139, 0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.8)",
                      border: "1px solid rgba(168, 85, 247, 0.3)",
                    }}
                  />
                  <Bar
                    dataKey="probability"
                    fill="#0ea5e9"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-linear-to-br from-green-500 to-emerald-500 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-400 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-white mb-1">Clima Agradável</p>
                <p className="text-sm text-slate-300">
                  Condições ideais para atividades ao ar livre
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-blue-500 to-cyan-500 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-6 h-6 text-blue-400 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-white mb-1">Tendência</p>
                <p className="text-sm text-slate-300">
                  Temperatura em queda após 18h
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-br from-orange-500 to-red-500 border-orange-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-orange-400 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-white mb-1">Alerta</p>
                <p className="text-sm text-slate-300">
                  Chance de chuva aumenta a noite
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="bg-linear-to-br from-slate-800 to-slate-900 border-purple-500/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Registros de Clima</CardTitle>
              <CardDescription>Histórico de dados climáticos</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleExportCSV}
                variant="outline"
                size="sm"
                className="text-xs text-white bg-transparent"
              >
                <Download className="w-4 h-4 mr-1" /> CSV
              </Button>
              <Button
                onClick={handleExportXLSX}
                variant="outline"
                size="sm"
                className="text-xs text-white bg-transparent"
              >
                <Download className="w-4 h-4 mr-1" /> XLSX
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-purple-500/20">
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Data
                  </th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Hora
                  </th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Local
                  </th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Condição
                  </th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Temperatura
                  </th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium">
                    Umidade
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-slate-700/50 hover:bg-slate-700/30 transition"
                  >
                    <td className="py-3 px-4 text-white">{record.date}</td>
                    <td className="py-3 px-4 text-slate-300">{record.time}</td>
                    <td className="py-3 px-4 text-slate-300">
                      {record.location}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded-full text-xs bg-purple-500/20 text-purple-300">
                        {record.condition}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-white">
                      {record.temperature}°C
                    </td>
                    <td className="py-3 px-4 font-medium text-white">
                      {record.humidity}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <Card className="bg-linear-to-br from-blue-500 to-slate-500 border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-white flex items-center"><Sparkle className="w-4 h-4 mr-2" />Análise de IA</CardTitle>
          <CardDescription className="text-white">
            Insights inteligentes sobre os dados climáticos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-slate-800/50 rounded-lg p-4 border border-purple-500/10">
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-white">Resumo Climático:</strong> {weatherDay?.summary ?? 'Sem resumo climático disponível.'}
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4 border border-purple-500/10">
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-white">Recomendações:</strong> {weatherDay?.recommendation ?? 'Sem recomendações disponíveis.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
