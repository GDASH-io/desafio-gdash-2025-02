import { useState, useEffect, type ElementType, Suspense } from "react";
import {
  Menu,
  X,
  LogOut,
  Home,
  Cloud,
  MessageSquare,
  Users,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import Dashboard from "@/components/dashboard/Dashboard";
import api from "@/services/axios";
import type { DataWeatherProps } from "@/types/types";
import User from "./User";
type NavItem = "home" | "weather" | "ai-feedback" | "users";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<NavItem>("home");
  const [allWeatherData, setAllWeatherData] = useState<DataWeatherProps[]>();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const { user, logout } = useAuth();
  const [dateNow] = useState(new Date().toLocaleDateString("en-CA"));

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }
    };

    const fetchWeatherData = async () => {
      try {
        const response = await api
          .get(`/api/weather/logs/filter?date=${dateNow}`)
          .then((res) => {
            console.log(res.data);
            return res.data;
          });
        setAllWeatherData(response);
      } catch (error) {
        console.error("Erro ao buscar dados do clima:", error);
      }
    };

    fetchWeatherData();
    // console.log(allWeatherData ? allWeatherData[1] : null);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems: { id: NavItem; label: string; icon: ElementType }[] = [
    { id: "home", label: "Início", icon: Home },
    { id: "weather", label: "Clima", icon: Cloud },
    { id: "ai-feedback", label: "IA Feedback", icon: MessageSquare },
    { id: "users", label: "Usuários", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-950 to-slate-950 flex">
      
      <div
        className={`fixed left-0 top-0 bottom-0 bg-linear-to-b from-slate-900 to-slate-800 border-r border-slate-500/20 transition-all duration-300 z-40 flex flex-col ${
          sidebarOpen ? "w-72" : "w-0"
        } ${
          !sidebarOpen && "-translate-x-full"
        } md:translate-x-0 md:relative md:w-72`}
      >
       
        <div className="p-6 border-b border-slate-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-linear-to-br from-slate-400 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">
                <Cloud />
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">GDash</h2>
          </div>
        </div>

        
        <div className="p-6 border-b border-slate-500/20">
          <div className="bg-linear-to-r from-slate-500/10 to-blue-500/10 border border-slate-500/20 rounded-lg p-4">
            <p className="text-xs text-slate-400 mb-1">Usuário ativo</p>
            <p className="font-semibold text-white text-sm truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>

       
        <nav className="flex-1 p-6 space-y-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (isMobile) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition duration-300 ${
                  isActive
                    ? "bg-linear-to-r from-slate-500/30 to-blue-500/30 border border-slate-500/50 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

      
        <div className="p-6 border-t border-slate-500/20">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg transition duration-300"
          >
            <LogOut className="w-5 h-5" />
            <span>Sair</span>
          </button>
        </div>
      </div>

    
      <div className="flex-1 flex flex-col">
       
        <div className="bg-linear-to-r from-slate-900/50 to-slate-900/50 border-b border-slate-500/20 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 hover:bg-slate-700 rounded-lg transition"
          >
            {sidebarOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>

          <h1 className="text-2xl font-bold text-white flex-1">
            {navItems.find((item) => item.id === activeTab)?.label ||
              "Dashboard"}
          </h1>

          <div className="text-sm text-slate-400">
            {new Date().toLocaleDateString("pt-BR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

       
        <div className="flex-1 overflow-auto p-6">
          <Suspense fallback={<div>Loading...</div>}>
            {activeTab === "home" &&
              (allWeatherData && allWeatherData!.length > 0 ? (
                <Dashboard allWeatherData={allWeatherData!} />
              ) : (
                <div className="text-white flex items-center gap-2 text-xl w-full h-full justify-center">
                  <AlertCircle className="w-6 h-6" />
                  Sem dados registrados
                </div>
              ))}
            {activeTab === "users" && <User />}
          </Suspense>
        </div>
      </div>
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}
