import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { WeatherLog } from "../../services/api";

type MainWeatherCardProps = {
  current?: WeatherLog;
  logs: WeatherLog[];
};

function buildSparklinePath(logs: WeatherLog[]): string {
  if (logs.length < 2) return "";

  const values = [...logs].reverse().map((l) => l.temperature);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const W = 1000;
  const H = 200;
  const step = W / (values.length - 1);

  const points = values.map((v, i) => {
    const x = i * step;
    const y = H - ((v - min) / range) * H * 0.7 - H * 0.1;
    return [x, y] as [number, number];
  });

  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const cpx = (px + cx) / 2;
    d += ` C${cpx},${py} ${cpx},${cy} ${cx},${cy}`;
  }

  return d;
}

export function MainWeatherCard({ current, logs }: MainWeatherCardProps) {
  const temp = current?.temperature ?? "--";

  const trend =
    logs.length >= 2
      ? logs[0].temperature > logs[1].temperature
        ? "up"
        : logs[0].temperature < logs[1].temperature
          ? "down"
          : "stable"
      : "stable";

  const trendDelta =
    logs.length >= 2
      ? Math.abs(logs[0].temperature - logs[1].temperature).toFixed(1)
      : "0.0";

  const sparkline = buildSparklinePath(logs);
  const areaPath = sparkline ? sparkline + ` L1000,200 L0,200 Z` : "";

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <div
      className="col-span-12 lg:col-span-8 relative overflow-hidden flex flex-col justify-between h-[360px]"
      style={{
        background: "#222a3d",
        borderRadius: "0.75rem",
        border: "1px solid rgba(60,74,70,0.10)",
      }}
    >
      <div className="relative z-10 p-10 pb-0">
        <div className="flex justify-between items-start">
          <div>
            <h3
              className="text-lg font-bold text-on-surface mb-1"
              style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
            >
              Real-time Monitoring
            </h3>
            <p className="text-on-surface-variant text-sm font-medium">
              Core Thermal Systems • {current?.nodeId || "Global Operations"}
            </p>
          </div>

          <div
            className="flex items-center gap-2 px-3 py-1"
            style={{
              background: "rgba(29,79,71,0.30)",
              borderRadius: "9999px",
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-primary live-pulse"
              style={{ boxShadow: "0 0 8px #57f1db" }}
            />
            <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">
              Live Stream
            </span>
          </div>
        </div>

        <div className="mt-10 flex items-baseline gap-4">
          <span
            className="text-8xl font-black text-primary tracking-tighter text-primary-glow leading-none"
            style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
          >
            {typeof temp === "number" ? `${temp.toFixed(1)}°C` : "--"}
          </span>
          <div className="flex flex-col gap-1">
            <TrendIcon
              className={`h-5 w-5 ${
                trend === "up"
                  ? "text-primary"
                  : trend === "down"
                    ? "text-error"
                    : "text-on-surface-variant"
              }`}
              strokeWidth={2.5}
            />
            <span className="text-on-surface-variant text-xs font-bold">
              {trend === "up" ? "+" : trend === "down" ? "-" : ""}
              {trendDelta}%
            </span>
          </div>
        </div>
      </div>

      {sparkline && (
        <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none opacity-40">
          <svg
            className="w-full h-full"
            viewBox="0 0 1000 200"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="chart-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#57f1db" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#57f1db" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#chart-grad)" />
            <path
              d={sparkline}
              fill="transparent"
              stroke="#57f1db"
              strokeWidth="3"
            />
          </svg>
        </div>
      )}

      {!sparkline && (
        <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none opacity-40">
          <svg
            className="w-full h-full"
            viewBox="0 0 1000 200"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="chart-grad-static"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#57f1db" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#57f1db" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,150 Q100,120 200,140 T400,100 T600,160 T800,80 T1000,120 L1000,200 L0,200 Z"
              fill="url(#chart-grad-static)"
            />
            <path
              d="M0,150 Q100,120 200,140 T400,100 T600,160 T800,80 T1000,120"
              fill="transparent"
              stroke="#57f1db"
              strokeWidth="3"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
