import {
  BarChart3,
  Bell,
  Gavel,
  LayoutDashboard,
  LogOut,
  Rocket,
  Settings,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getUserProfile, type UserProfile } from "../../services/api";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Fleet Management", icon: BarChart3, to: "/spacex" },
  { label: "Automated Alerts", icon: Bell, to: "#" },
  { label: "Deep Analytics", icon: Rocket, to: "#" },
  { label: "Compliance", icon: Gavel, to: "#" },
];

export function DashboardSidebar() {
  const { pathname } = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    getUserProfile()
      .then(setUser)
      .catch(() => null);
  }, []);

  return (
    <aside
      className="flex flex-col h-screen w-72 fixed left-0 top-0 z-40"
      style={{ background: "linear-gradient(to right, #131b2e, #171f33)" }}
    >
      {/* Logo */}
      <div className="px-8 pt-10 pb-12">
        <span
          className="text-lg font-black text-white tracking-tight"
          style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
        >
          Dashboard
        </span>
      </div>

      {/* Nav */}
      <nav
        className="flex-1 flex flex-col text-sm font-semibold"
        style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
      >
        {navItems.map(({ label, icon: Icon, to }) => {
          const isActive = pathname === to;
          return (
            <Link
              key={label}
              to={to}
              className={[
                "flex items-center gap-4 px-6 py-4 transition-all duration-300 ease-in-out",
                isActive
                  ? "bg-surface-container-high text-on-surface border-l-2 border-primary"
                  : "text-on-surface-variant opacity-70 hover:bg-surface-container hover:text-on-surface hover:opacity-100",
              ].join(" ")}
            >
              <Icon
                className="h-5 w-5 shrink-0"
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span>{label}</span>
            </Link>
          );
        })}

        {/* Users — só aparece como item extra */}
        <Link
          to="/users"
          className={[
            "flex items-center gap-4 px-6 py-4 transition-all duration-300 ease-in-out",
            pathname === "/users"
              ? "bg-surface-container-high text-on-surface border-l-2 border-primary"
              : "text-on-surface-variant opacity-70 hover:bg-surface-container hover:text-on-surface hover:opacity-100",
          ].join(" ")}
        >
          <Users
            className="h-5 w-5 shrink-0"
            strokeWidth={pathname === "/users" ? 2.5 : 1.8}
          />
          <span>Gestão de Usuários</span>
        </Link>

        {/* Settings — empurrado para o fundo */}
        <Link
          to="#"
          className="mt-auto mb-8 flex items-center gap-4 px-6 py-4 text-on-surface-variant opacity-70 hover:bg-surface-container hover:text-on-surface hover:opacity-100 transition-all duration-300"
        >
          <Settings className="h-5 w-5 shrink-0" strokeWidth={1.8} />
          <span>Settings</span>
        </Link>
      </nav>

      {/* User Profile + Logout */}
      <div
        className="p-4 flex items-center gap-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div
          className="h-9 w-9 rounded-full flex items-center justify-center shrink-0"
          style={{ background: "#2d3449" }}
        >
          <span className="text-sm font-bold" style={{ color: "#57f1db" }}>
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-on-surface truncate">
            {user?.name ?? "Carregando..."}
          </p>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest truncate">
            {user?.email ?? ""}
          </p>
        </div>

        {/* Logout button */}
        <button
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/";
          }}
          title="Sair"
          className="p-2 rounded-lg transition-all shrink-0"
          style={{ color: "#bacac5" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "#ffb4ab";
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(255,180,171,0.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "#bacac5";
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
          }}
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}
