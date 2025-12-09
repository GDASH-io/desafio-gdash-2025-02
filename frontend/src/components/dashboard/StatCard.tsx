import React from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Trend = "up" | "down"

interface StatCardProps {
  label: string
  value: string
  delta: string
  trend: Trend
  helper?: string
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  delta,
  trend,
  helper
}) => {
  const isUp = trend === "up"
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight

  return (
    <Card className="border-slate-800 bg-slate-950/60">
      <CardHeader className="space-y-1 pb-2">
        <CardTitle className="text-xs font-medium text-slate-400">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold tracking-tight">{value}</span>
          {helper && (
            <span className="text-[11px] text-slate-500">
              {helper}
            </span>
          )}
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
            isUp
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-rose-500/10 text-rose-400"
          )}
        >
          <TrendIcon className="h-3 w-3" />
          <span>{delta}</span>
        </div>
      </CardContent>
    </Card>
  )
}
