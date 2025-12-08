import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { WeatherData } from "@/types/weather";

interface Props {
  data: WeatherData[];
}

export default function RainChart({ data }: Props) {
  const chartData = data.map((item) => ({
    date: new Date(item.createdAt).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    rain_probability: item.rain_probability ?? 0,
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer>
        <AreaChart data={chartData}>
          <CartesianGrid stroke="#ffffff20" />
          <XAxis dataKey="date" stroke="#fff" />
          <YAxis stroke="#fff" />
          <Tooltip />

          <Area
            type="monotone"
            dataKey="rain_probability"
            stroke="#a855f7"
            fill="#a855f780"
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
