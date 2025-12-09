import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";
import { buscarWeatherLogs } from "../../services/Api";
import type WeatherLogDto from "../../model/WeatherLogDto";

interface TemperatureChartProps {
  lastWeather?: { city?: string } | null;
  token: string;
}

export function TemperatureChart({ lastWeather, token }: TemperatureChartProps) {
  const [logs, setLogs] = useState<WeatherLogDto[]>([]);

  useEffect(() => {
    if (!token || !lastWeather?.city) return;

    buscarWeatherLogs((data: WeatherLogDto[]) => {
      if (!data || data.length === 0) return;

      const filteredLogs = data
        .filter(
          (log) =>
            log.temperature > 0 &&
            log.createdAt &&
            log.city.toLowerCase().trim() ===
              lastWeather.city?.toLowerCase().trim()
        )
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
        );

      setLogs(filteredLogs);
    }, token);
  }, [lastWeather, token]);

  return (
    <div className="bg-[#1E293B] text-white p-6 rounded-xl border border-white/10 shadow-lg">
      <h2 className="text-xl font-semibold mb-6">Histórico de Temperatura</h2>

      <div className="w-full h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={logs}>
            <CartesianGrid stroke="#94A3B8" strokeDasharray="4 4" />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: "#F1F5F9" }}
              tickFormatter={(tick) => {
                const d = new Date(tick);
                return isNaN(d.getTime())
                  ? ""
                  : `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
              }}
            />
            <YAxis tick={{ fill: "#F1F5F9" }} unit="°C" />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1E293B",
                border: "1px solid #3B82F6",
                color: "#F1F5F9"
              }}
              labelFormatter={(label) => new Date(label).toLocaleString()}
              formatter={(value) => [`${value}°C`, "Temperatura"]}
            />

            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ r: 3, fill: "#3B82F6" }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
