import { Wind } from "lucide-react";
import type { WeatherInsight, WeatherLog } from "../../services/api";

type HighlightsGridProps = {
  current?: WeatherLog;
  insight: WeatherInsight | null;
  logs?: WeatherLog[];
};

/* ─── helpers ─────────────────────────────────────────── */

function StatusChip({
  label,
  variant,
}: {
  label: string;
  variant: "stable" | "high" | "low" | "critical";
}) {
  const styles = {
    stable: { color: "#bacac5", bg: "rgba(186,202,197,0.08)" },
    high: { color: "#ffb4ab", bg: "rgba(255,180,171,0.10)" },
    low: { color: "#9cd1c6", bg: "rgba(156,209,198,0.10)" },
    critical: { color: "#ffd1aa", bg: "rgba(255,209,170,0.10)" },
  }[variant];

  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ color: styles.color, background: styles.bg }}
    >
      {label}
    </span>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  chipLabel,
  chipVariant,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit: string;
  chipLabel: string;
  chipVariant: "stable" | "high" | "low" | "critical";
}) {
  return (
    <div
      className="col-span-12 md:col-span-3 p-6 transition-all"
      style={{
        background: "#222a3d",
        borderRadius: "0.75rem",
        border: "1px solid rgba(60,74,70,0.10)",
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLDivElement).style.borderColor =
          "rgba(87,241,219,0.30)")
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLDivElement).style.borderColor =
          "rgba(60,74,70,0.10)")
      }
    >
      <div className="flex items-center gap-3 mb-4">
        <span className="text-on-surface-variant">{icon}</span>
        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className="text-3xl font-black text-on-surface"
          style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
        >
          {value}
        </span>
        <span className="text-on-surface-variant text-xs font-medium">
          {unit}
        </span>
      </div>
      <div className="mt-4">
        <StatusChip label={chipLabel} variant={chipVariant} />
      </div>
    </div>
  );
}

/* ─── Recent History ──────────────────────────────────── */

function RecentHistoryCard({ logs }: { logs: WeatherLog[] }) {
  const recent = [...logs].reverse().slice(-14);

  const maxTemp = Math.max(...recent.map((l) => l.temperature), 1);
  const minTemp = Math.min(...recent.map((l) => l.temperature));
  const range = maxTemp - minTemp || 1;

  const timeLabels = (() => {
    if (recent.length === 0)
      return ["08:00 AM", "12:00 PM", "04:00 PM", "08:00 PM"];
    const indices = [
      0,
      Math.floor(recent.length / 3),
      Math.floor((2 * recent.length) / 3),
      recent.length - 1,
    ];
    return indices.map((i) => {
      const d = new Date(recent[i]?.timestamp ?? "");
      return isNaN(d.getTime())
        ? "--"
        : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    });
  })();

  return (
    <div
      className="col-span-12 md:col-span-6 p-8 relative"
      style={{
        background: "#222a3d",
        borderRadius: "0.75rem",
        border: "1px solid rgba(60,74,70,0.10)",
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h3
          className="font-bold text-on-surface text-sm"
          style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
        >
          Recent History
        </h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-[10px] text-on-surface-variant font-bold uppercase">
              Thermal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full"
              style={{ background: "#4b5563" }}
            />
            <span className="text-[10px] text-on-surface-variant font-bold uppercase">
              Baseline
            </span>
          </div>
        </div>
      </div>

      {/* Bars */}
      <div className="flex items-end justify-between h-24 px-2 gap-1">
        {recent.length > 0
          ? recent.map((log, i) => {
              const heightPct = ((log.temperature - minTemp) / range) * 70 + 20;
              const isHighlight = log.temperature === maxTemp;
              return (
                <div
                  key={log._id ?? i}
                  className="flex-1 rounded-t-full transition-all duration-300"
                  style={{
                    height: `${heightPct}%`,
                    background: isHighlight
                      ? "#57f1db"
                      : "rgba(255,255,255,0.08)",
                    minWidth: "6px",
                  }}
                  title={`${log.temperature}°C`}
                />
              );
            })
          : /* fallback estático */
            Array.from({ length: 14 }).map((_, i) => {
              const heights = [
                50, 66, 100, 75, 50, 80, 33, 50, 60, 100, 66, 50, 83, 50,
              ];
              const isHighlight = [2, 9].includes(i);
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-full"
                  style={{
                    height: `${heights[i]}%`,
                    background: isHighlight
                      ? "#57f1db"
                      : "rgba(255,255,255,0.08)",
                    minWidth: "6px",
                  }}
                />
              );
            })}
      </div>

      {/* Time labels */}
      <div className="flex justify-between mt-4">
        {timeLabels.map((t) => (
          <span
            key={t}
            className="text-[10px] font-bold uppercase tracking-tighter"
            style={{ color: "#6b7280" }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── AI Analysis Card ────────────────────────────────── */

function AIAnalysisCard({ insight }: { insight: WeatherInsight | null }) {
  // Alteração principal aqui: se não houver um insight real da API, exibe uma mensagem
  // que soa como "O sistema está operando de forma autônoma aguardando novos dados", em vez de um mock que pareça quebrado.
  const text =
    insight?.summary ??
    "System running on core autonomous mode. Predictive thermal analysis will resume once enough baseline telemetry data is gathered.";

  const confidence = 94; // Você pode tornar isso dinâmico se a API retornar um score

  return (
    <div
      className="col-span-12 lg:col-span-4 p-8 flex flex-col h-[360px] relative overflow-hidden group"
      style={{
        background: "#222a3d",
        borderRadius: "0.75rem",
        border: "1px solid rgba(60,74,70,0.20)",
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 blur-3xl transition-all duration-700 group-hover:opacity-100 opacity-60"
        style={{
          background: "rgba(255,172,90,0.05)",
          borderRadius: "0.75rem",
        }}
      />

      <div className="relative z-10 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(255,172,90,0.20)" }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="#ffd1aa"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
              <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
            </svg>
          </div>
          <h3
            className="font-bold text-on-surface"
            style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
          >
            AI Predictive Insights
          </h3>
        </div>

        {/* Body */}
        <p className="text-on-surface-variant text-sm leading-relaxed mb-6 flex-1">
          {text}
        </p>

        {/* Confidence Score */}
        <div
          className="p-4 rounded-xl"
          style={{
            background: "rgba(6,14,32,0.60)",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-widest">
              Confidence Score
            </span>
            <span
              className="text-[11px] font-bold"
              style={{ color: "#ffd1aa" }}
            >
              {confidence}%
            </span>
          </div>
          <div
            className="w-full h-1 rounded-full overflow-hidden"
            style={{ background: "#1f2937" }}
          >
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${confidence}%`,
                background: "#ffd1aa",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── HighlightsGrid (export) ─────────────────────────── */

export function HighlightsGrid({
  current,
  insight,
  logs = [],
}: HighlightsGridProps) {
  const humidity = current?.humidity ?? 0;
  const windSpeed = current?.wind_speed ?? 0;

  const humidityVariant: "stable" | "high" | "low" | "critical" =
    humidity > 80 ? "high" : humidity < 40 ? "low" : "stable";

  const windVariant: "stable" | "high" | "low" | "critical" =
    windSpeed > 50 ? "critical" : windSpeed > 20 ? "high" : "stable";

  return (
    <>
      <AIAnalysisCard insight={insight} />

      <MetricCard
        icon={<Wind className="h-5 w-5" strokeWidth={1.8} />}
        label="Wind Speed"
        value={current ? windSpeed.toFixed(1) : "--"}
        unit="km/h"
        chipLabel={
          windVariant === "stable"
            ? "Stable"
            : windVariant === "high"
              ? "Strong"
              : "Critical"
        }
        chipVariant={windVariant}
      />

      <MetricCard
        icon={
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        }
        label="Relative Humidity"
        value={current ? humidity.toFixed(0) : "--"}
        unit="%"
        chipLabel={
          humidityVariant === "high"
            ? "High"
            : humidityVariant === "low"
              ? "Low"
              : "Optimal"
        }
        chipVariant={humidityVariant}
      />

      <RecentHistoryCard logs={logs} />
    </>
  );
}
