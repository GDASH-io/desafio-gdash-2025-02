import React from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInsights } from "@/hooks/useInsights";
import { WeatherFieldLabels } from "@/utils/weatherFieldLabels"; // <-- IMPORTANTE

function generateAlertsFromData(data?: Record<string, any>) {
  if (!data) return [];
  const alerts: { id: string; title: string; tone?: "warn" | "info" | "danger" }[] = [];

  const temp = Number(data.temperature ?? data.temp ?? NaN);
  const rainProb = Number(data.rain_probability ?? data.rainProbability ?? NaN);
  const humidity = Number(data.humidity ?? NaN);
  const wind = Number(data.wind_speed ?? NaN);

  if (!Number.isNaN(temp) && temp >= 35) alerts.push({ id: "heat", title: "Calor extremo", tone: "danger" });
  if (!Number.isNaN(temp) && temp >= 28 && temp < 35) alerts.push({ id: "hot", title: "Temperatura elevada", tone: "warn" });
  if (!Number.isNaN(rainProb) && rainProb >= 60) alerts.push({ id: "rain", title: "Alta chance de chuva", tone: "warn" });
  if (!Number.isNaN(humidity) && humidity >= 85) alerts.push({ id: "humid", title: "Umidade muito alta", tone: "info" });
  if (!Number.isNaN(wind) && wind >= 50) alerts.push({ id: "wind", title: "Vento forte", tone: "warn" });

  return alerts;
}

export default function InsightCard() {
  const { insight, loading, error, refresh } = useInsights({ intervalMs: 2 * 60 * 1000 }); // 2 min

  const alerts = React.useMemo(() => generateAlertsFromData(insight?.data), [insight]);

return (
  <Card className="bg-purple-900 text-white shadow-lg rounded-2xl p-4">
    {loading ? (
      <Skeleton className="h-28 w-full" />
    ) : error ? (
      <div className="text-sm text-red-300">Erro ao carregar insight: {error}</div>
    ) : (
      <>
        {/* Header + Botão */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold tracking-wide">Insight do Clima</h2>

          <Button
            size="sm"
            variant="secondary"
            className="bg-white/20 hover:bg-white/30 text-white"
            onClick={() => refresh()}
          >
            Atualizar
          </Button>
        </div>

        {/* Texto do insight */}
        <p className="text-base leading-relaxed opacity-90 mb-4">
          {insight?.insight}
        </p>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {alerts.map((a) => (
              <span
                key={a.id}
                className={
                  "px-3 py-1 rounded-full text-sm font-medium shadow-sm backdrop-blur " +
                  (a.tone === "danger"
                    ? "bg-red-600/80 text-white"
                    : a.tone === "warn"
                    ? "bg-yellow-400/90 text-black"
                    : "bg-blue-500/90 text-white")
                }
              >
                {a.title}
              </span>
            ))}
          </div>
        )}

        {/* Dados do clima */}
        {insight?.data && (
          <div className="mt-5 text-sm text-purple-100 grid grid-cols-2 gap-4">
            {["temperature", "feels_like", "humidity", "rain_probability", "wind_speed"].map((k) =>
              insight.data && k in insight.data ? (
                <div
                  key={k}
                  className="flex flex-col p-3 bg-white/10 rounded-xl shadow-sm"
                >
                  <span className="opacity-80 text-xs">
                    {WeatherFieldLabels[k] ?? k}
                  </span>

                  <span className="font-bold text-base mt-1">
                    {String(insight.data[k])}
                    {k === "temperature" || k === "feels_like"
                      ? "°C"
                      : k === "rain_probability"
                      ? "%"
                      : k === "wind_speed"
                      ? " km/h"
                      : ""}
                  </span>
                </div>
              ) : null
            )}
          </div>
        )}
      </>
    )}
  </Card>
);
}
