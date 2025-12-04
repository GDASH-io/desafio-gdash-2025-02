import { useAuth } from "@/hooks/useAuth"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "./ui/button"
import { LogOut, User } from "lucide-react"

export function Header() {
  const { user, logout } = useAuth()

  return (
    <div className="flex px-6 py-3 justify-between border-b items-center border-muted">
      <h1 className="text-2xl font-semibold text-foreground tracking-tight">Desafio <span className="text-chart-2 font-bold">GDASH</span></h1>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="cursor-pointer p-1">
              <div className="text-end">
                <p className="text-sm">{user?.name}</p>
                <p className="text-xs">{user?.email}</p>
              </div>
              <User className="size-5" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="mr-4">
          <DropdownMenuLabel>Opções</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}>
            <LogOut className="size-4" />
            Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}