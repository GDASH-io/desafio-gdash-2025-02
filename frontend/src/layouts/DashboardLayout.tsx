import React from "react"
import { Sidebar } from "../components/layout/Sidebar"
import { Header } from "../components/layout/Header"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto px-6 pb-6 pt-4">
          {children}
        </main>
      </div>
    </div>
  )
}
