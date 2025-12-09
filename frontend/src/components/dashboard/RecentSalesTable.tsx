import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const rows = [
  { id: "#9812", name: "Acme Corp", amount: "$4,280", status: "Paid", initials: "AC" },
  { id: "#9813", name: "Globex", amount: "$1,920", status: "Pending", initials: "G" },
  { id: "#9814", name: "Wayne Tech", amount: "$8,120", status: "Paid", initials: "WT" },
  { id: "#9815", name: "Stark Industries", amount: "$2,410", status: "Failed", initials: "SI" }
]

const statusColors: Record<string, string> = {
  Paid: "bg-emerald-500/10 text-emerald-400",
  Pending: "bg-amber-500/10 text-amber-300",
  Failed: "bg-rose-500/10 text-rose-400"
}

export const RecentSalesTable: React.FC = () => {
  return (
    <Card className="border-slate-800 bg-slate-950/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
        <p className="text-[11px] text-slate-500">Last transactions and status</p>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <div className="max-h-64 overflow-y-auto text-xs">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] text-slate-500">
                <th className="py-2 text-left font-medium">Customer</th>
                <th className="py-2 text-left font-medium">Invoice</th>
                <th className="py-2 text-left font-medium">Amount</th>
                <th className="py-2 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-900/60 text-xs last:border-0 hover:bg-slate-900/40"
                >
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6 border border-slate-800 text-[10px]">
                        <AvatarFallback>{row.initials}</AvatarFallback>
                      </Avatar>
                      <span className="text-slate-200">{row.name}</span>
                    </div>
                  </td>
                  <td className="py-2 text-slate-400">{row.id}</td>
                  <td className="py-2 text-slate-200">{row.amount}</td>
                  <td className="py-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        statusColors[row.status]
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
