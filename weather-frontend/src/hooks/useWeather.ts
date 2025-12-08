import { useEffect, useState } from "react";
import { getWeatherLogs } from "../service/WeatherLogs";
import type { WeatherData } from "@/types/weather";

export function useWeather() {
  const [logs, setLogs] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getWeatherLogs();
        setLogs(data);
      } catch (err) {
        console.error("Erro ao carregar logs de clima:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const last = logs.at(-1) ?? null;

  return { logs, loading, last };
}
