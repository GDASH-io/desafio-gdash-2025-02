import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Rocket,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getSpacexLaunches, type SpacexLaunch } from "../services/api";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { DashboardSidebar } from "./dashboard/DashboardSidebar";

/* ─── Status badge ─────────────────────────────────── */
function LaunchBadge({ success }: { success: boolean | null }) {
  if (success === true)
    return (
      <span
        className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full"
        style={{
          color: "#57f1db",
          background: "rgba(87,241,219,0.12)",
          border: "1px solid rgba(87,241,219,0.25)",
        }}
      >
        <CheckCircle2 className="h-3 w-3" />
        Sucesso
      </span>
    );

  if (success === false)
    return (
      <span
        className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full"
        style={{
          color: "#ffb4ab",
          background: "rgba(255,180,171,0.12)",
          border: "1px solid rgba(255,180,171,0.25)",
        }}
      >
        <XCircle className="h-3 w-3" />
        Falha
      </span>
    );

  return (
    <span
      className="text-[10px] font-bold px-2 py-1 rounded-full"
      style={{
        color: "#9ca3af",
        background: "rgba(156,163,175,0.12)",
        border: "1px solid rgba(156,163,175,0.20)",
      }}
    >
      Pendente
    </span>
  );
}

/* ─── Launch card ──────────────────────────────────── */
function LaunchCard({ launch }: { launch: SpacexLaunch }) {
  return (
    <div
      className="flex flex-col p-6 transition-all duration-300 group"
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
      {/* Top row */}
      <div className="flex justify-between items-start mb-4">
        <div
          className="p-2 rounded-xl transition-transform group-hover:scale-110"
          style={{ background: "#171f33" }}
        >
          <Rocket className="h-5 w-5" style={{ color: "#57f1db" }} />
        </div>
        <LaunchBadge success={launch.success} />
      </div>

      {/* Title */}
      <h3
        className="text-on-surface font-bold text-base truncate mb-1"
        style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
        title={launch.name}
      >
        {launch.name}
      </h3>

      {/* Date */}
      <p className="flex items-center gap-1 text-xs text-on-surface-variant mb-4">
        <Calendar className="h-3 w-3" />
        {new Date(launch.date_utc).toLocaleDateString("pt-BR")}
      </p>

      {/* Rocket name */}
      <div
        className="p-3 rounded-xl text-sm text-on-surface flex-1"
        style={{ background: "rgba(11,19,38,0.50)" }}
      >
        <span
          className="text-[10px] font-bold uppercase tracking-widest block mb-1"
          style={{ color: "#57f1db" }}
        >
          Foguete
        </span>
        {launch.rocket?.name ?? "Desconhecido"}
      </div>

      {/* Details */}
      {launch.details && (
        <p
          className="mt-3 text-xs text-on-surface-variant line-clamp-2"
          title={launch.details}
        >
          {launch.details}
        </p>
      )}
    </div>
  );
}

/* ─── Skeleton ─────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div
      className="h-52 animate-pulse rounded-[0.75rem]"
      style={{ background: "#222a3d", border: "1px solid rgba(60,74,70,0.10)" }}
    />
  );
}

/* ─── Main component ───────────────────────────────── */
export function SpacexDashboard() {
  const [launches, setLaunches] = useState<SpacexLaunch[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = async (pageNumber: number) => {
    setLoading(true);
    try {
      const response = await getSpacexLaunches(pageNumber, 9);
      setLaunches(response.data);
      setTotalPages(response.meta.totalPages);
      setPage(response.meta.page);
    } catch (error) {
      console.error("Erro ao buscar lançamentos", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(page);
  }, [page]);

  return (
    <div
      className="flex min-h-screen"
      style={{
        background: "#0b1326",
        color: "#dae2fd",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div className="hidden lg:flex">
        <DashboardSidebar />
      </div>

      <main
        className="flex-1 p-4 md:p-8 pb-24 overflow-y-auto w-full"
        style={{ marginLeft: "18rem" }}
      >
        <DashboardHeader
          title="Fleet Management"
          statusLabel="Lançamentos SpaceX"
          showExport={false}
        />

        {/* Grid de cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)
            : launches.map((launch) => (
                <LaunchCard key={launch.id} launch={launch} />
              ))}
        </div>

        {/* Paginação */}
        <div className="flex justify-center items-center gap-4 pt-10">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-on-surface disabled:opacity-40 hover:bg-surface-container-high transition-all"
            style={{ border: "1px solid rgba(60,74,70,0.30)" }}
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>

          <span className="text-sm text-on-surface-variant">
            Página <span className="text-on-surface font-bold">{page}</span> de{" "}
            {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-on-surface disabled:opacity-40 hover:bg-surface-container-high transition-all"
            style={{ border: "1px solid rgba(60,74,70,0.30)" }}
          >
            Próximo
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
