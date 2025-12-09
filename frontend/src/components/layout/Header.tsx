import React from "react"
import { Search, Bell } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Search..."
            className="h-9 w-64 border-slate-800 bg-slate-900 pl-8 text-xs"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button
          className="relative h-9 w-9 rounded-full border border-slate-800 bg-slate-900 p-0 text-slate-200 hover:bg-slate-800"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1 top-1 inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </Button>
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
          <div className="hidden text-xs leading-tight md:block">
            <p className="font-medium">Admin User</p>
            <p className="text-slate-400">admin@acme.io</p>
          </div>
        </div>
      </div>
    </header>
  )
}
