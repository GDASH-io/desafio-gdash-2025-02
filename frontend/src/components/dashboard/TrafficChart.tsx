import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const data: { label: string; value: number }[] = [
  { label: "00h", value: 32 },
  { label: "04h", value: 41 },
  { label: "08h", value: 76 },
  { label: "12h", value: 92 },
  { label: "16h", value: 84 },
  { label: "20h", value: 67 },
  { label: "24h", value: 54 }
]

export const TrafficChart: React.FC = () => {
  const max = Math.max(...data.map((d) => d.value))

  return (
    <Card className="h-full border-slate-800 bg-slate-950/60">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold">Traffic</CardTitle>
        <span className="text-[11px] text-slate-500">Requests · last 24h</span>
      </CardHeader>
      <CardContent className="flex h-56 flex-col justify-end">
        <div className="flex h-40 items-end gap-2">
          {data.map((point) => (
            <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex w-full flex-col justify-end rounded-full bg-slate-900">
                <div
                  className="rounded-full bg-gradient-to-t from-sky-500 to-indigo-500"
                  style={{ height: `${(point.value / max) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">{point.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
