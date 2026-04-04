import { Bell, Download, Settings, TableProperties } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";

type DashboardHeaderProps = {
  title: ReactNode;
  subtitle?: string;
  showExport?: boolean;
  statusLabel?: string;
  searchValue?: string;
  onSearchChange?: (e: ChangeEvent<HTMLInputElement>) => void;
};

export function DashboardHeader({
  title,
  subtitle,
  showExport = true,
  statusLabel = "Status: Operational",
  searchValue = "",
  onSearchChange,
}: DashboardHeaderProps) {
  return (
    <>
      <header
        className="
          flex justify-between items-center h-16
          fixed top-0 right-0 left-72 z-50
          px-8
          border-b
        "
        style={{
          background: "rgba(11, 19, 38, 0.90)",
          backdropFilter: "blur(16px)",
          borderColor: "rgba(255,255,255,0.06)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
        }}
      >
        {onSearchChange ? (
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              placeholder="Search location or node..."
              value={searchValue}
              onChange={onSearchChange}
              className="
                w-64 pl-10 pr-4 py-2 text-xs rounded-lg
                text-on-surface-variant placeholder:text-on-surface-variant
                border-none outline-none
                transition-all
                focus:ring-1 focus:ring-primary
              "
              style={{ background: "#171f33" }}
            />
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <button
            className="p-2 rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
            style={{ background: "transparent" }}
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" strokeWidth={1.8} />
          </button>
          <button
            className="p-2 rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
            aria-label="Settings"
          >
            <Settings className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      <div className="flex justify-between items-end pt-16 mb-10">
        <div>
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-1">
            {statusLabel}
          </p>
          <h1
            className="text-3xl font-extrabold text-on-surface tracking-tight"
            style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-on-surface-variant">{subtitle}</p>
          )}
        </div>

        {showExport && (
          <div className="flex gap-3">
            <button
              className="
                flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium
                text-on-surface hover:bg-surface-container-high
                transition-all
              "
              style={{ border: "1px solid rgba(60,74,70,0.30)" }}
            >
              <Download className="h-4 w-4" strokeWidth={1.8} />
              Baixar CSV
            </button>

            <button
              className="
                flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold
                text-on-primary active:scale-95 transition-all
              "
              style={{
                background: "linear-gradient(135deg, #57f1db, #2dd4bf)",
                boxShadow: "0 8px 24px rgba(87,241,219,0.15)",
              }}
            >
              <TableProperties className="h-4 w-4" strokeWidth={2} />
              Export Excel
            </button>
          </div>
        )}
      </div>
    </>
  );
}
