import { api } from "@/lib/ky";

export async function exportLogs(param: "csv" | "xlsx") {
  const blob = await api.get(`weather/logs/export.${param}`).blob();

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `weather_logs.${param}`
  link.click();
  URL.revokeObjectURL(url);
}
