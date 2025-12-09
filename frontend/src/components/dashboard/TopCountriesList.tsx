import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const countries = [
  { name: "United States", code: "US", value: 42 },
  { name: "Brazil", code: "BR", value: 18 },
  { name: "Germany", code: "DE", value: 13 },
  { name: "India", code: "IN", value: 11 },
  { name: "Japan", code: "JP", value: 8 }
]

export const TopCountriesList: React.FC = () => {
  return (
    <Card className="h-full border-slate-800 bg-slate-950/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Top Countries</CardTitle>
        <p className="text-[11px] text-slate-500">Share of active sessions</p>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {countries.map((country) => (
          <div key={country.code} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-200">
                {country.name}
              </span>
              <span className="text-slate-400">
                {country.value}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500"
                style={{ width: `${country.value}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
