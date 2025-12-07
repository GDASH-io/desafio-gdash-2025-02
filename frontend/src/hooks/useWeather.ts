import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/ky";
import type { Weather } from "@/_types/weather";
import type { Insights } from "@/_types/insights";

export interface WeatherHourlyTodayResponse {
  hour: number,
  temperature: number,
  source: "historical" | "forecast"
}

interface WeatherHistoryWeekResponse {
  day: string,
  avgTemperature: number,
  avgHumidity: number,
  avgWindSpeed: number,
  avgPrecipitation: number,
  avgRainProbability: number
}

interface WeatherHistoryMonthResponse {
  weekStart: string;
  avgTemperature: number;
  avgHumidity: number;
  avgWindSpeed: number;
  avgPrecipitation: number;
  avgRainProbability: number;
}

export function useCurrentWeather() {
  return useQuery({
    queryKey: ["weather", "current"],
    queryFn: async () => {
      return api.get("weather/logs/latest").json<Weather>();
    },
    staleTime: 1000 * 60,
  });
}

export function useWeatherHistory(limit?: number) {
  return useQuery({
    queryKey: ["weather", "list"],
    queryFn: async () => {
      return api.get(`weather/logs?limit=${limit}`).json<Weather[]>();
    },
    staleTime: 1000 * 60,
  });
}

export function useWeatherHourlyToday() {
  return useQuery({
    queryKey: ["weather", "hourly"],
    queryFn: async () => {
      return api.get(`weather/logs/hourly-today`).json<WeatherHourlyTodayResponse[]>();
    },
    staleTime: 1000 * 60,
  });
}

export function useWeatherHistoryWeek() {
  return useQuery({
    queryKey: ["weather", "week"],
    queryFn: async () => {
      return api.get("weather/logs/week").json<WeatherHistoryWeekResponse[]>();
    },
    staleTime: 1000 * 60,
  });
}

export function useWeatherHistoryMonth() {
  return useQuery({
    queryKey: ["weather", "month"],
    queryFn: async () => {
      return api.get("weather/logs/month").json<WeatherHistoryMonthResponse[]>();
    },
    staleTime: 1000 * 60,
  });
}

export function useWeatherInsights() {
  return useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      return api.get("weather/insights/latest").json<Insights>()
    },
    staleTime: 1000 * 60
  })
}
