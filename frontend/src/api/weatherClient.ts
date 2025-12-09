import axios from "axios";
import type { WeatherResponse } from "./types";

const api = axios.create({
  baseURL: "http://localhost:3000", 
});

export async function fetchWeather(): Promise<WeatherResponse> {
  const res = await api.get("/api/weather/today");
  console.log(res.data);
  return res.data;
}