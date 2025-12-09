import React from "react"
import { LayoutDashboard, BarChart3, Settings, Users, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: BarChart3, label: "Analytics", active: false },
  { icon: Users, label: "Users", active: false },
  { icon: Settings, label: "Settings", active: false }
]

export const Sidebar: React.FC = () => {
  return (
    <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-950/90">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 text-xs font-bold">
          DB
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight">Acme Dashboard</span>
          <span className="text-xs text-slate-400">v2.0</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
              "hover:bg-slate-900 hover:text-slate-50",
              item.active && "bg-slate-900 text-slate-50",
              !item.active && "text-slate-400"
            )}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="border-t border-slate-800 px-3 py-3">
        <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 transition hover:bg-slate-900 hover:text-slate-50">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}
