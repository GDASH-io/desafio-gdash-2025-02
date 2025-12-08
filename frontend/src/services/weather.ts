import { api } from "./api";

export const listWeatherLogs = async () => {
  const { data } = await api.get("/weather");

  return data;
};
