import { useEffect, useState } from "react";
import type { WeatherResponse } from "../api/types";
import { fetchWeather } from "../api/weatherClient";

export function useWeather() {
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const weather = await fetchWeather();
        setData(weather);
      } catch (err) {
        setError("Erro ao buscar dados climáticos.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { data, loading, error };
}