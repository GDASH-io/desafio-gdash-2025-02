import axios from "axios";
import type { WeatherData } from "@/types/weather";

export async function getWeatherLogs(): Promise<WeatherData[]> {
  const res = await axios.get("http://localhost:3000/api/weather/logs");
  return res.data;
}
