import React from "react"
import { StatCard } from "@/components/dashboard/StatCard"
import { TrafficChart } from "@/components/dashboard/TrafficChart"
import { RecentSalesTable } from "@/components/dashboard/RecentSalesTable"
import { TopCountriesList } from "@/components/dashboard/TopCountriesList"

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <p className="text-xs text-slate-400">
          High-level metrics and real-time insights for the last 24 hours.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Users"
          value="1,284"
          delta="+8.2%"
          trend="up"
          helper="vs. previous 24h"
        />
        <StatCard
          label="Revenue"
          value="$32,940"
          delta="+3.1%"
          trend="up"
          helper="MRR · USD"
        />
        <StatCard
          label="Error Rate"
          value="0.23%"
          delta="-0.05%"
          trend="down"
          helper="Last deploy stable"
        />
        <StatCard
          label="Avg. Latency"
          value="184 ms"
          delta="-12 ms"
          trend="up"
          helper="p95 · global"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TrafficChart />
        </div>
        <TopCountriesList />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentSalesTable />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <h2 className="mb-2 text-sm font-semibold">System Health</h2>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center justify-between">
              <span className="text-slate-400">API</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                Operational
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Workers</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                Operational
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">Billing</span>
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                Degraded
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
