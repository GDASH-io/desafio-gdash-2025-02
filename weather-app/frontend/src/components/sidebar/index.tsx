import { NavLink } from 'react-router-dom'
import { Cloud, UserCircle, Users, Gamepad2, LogOut, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: Cloud,
  },
  {
    name: 'Meu Perfil',
    path: '/profile',
    icon: UserCircle,
  },
  {
    name: 'Usuários',
    path: '/users',
    icon: Users,
  },
  {
    name: 'Pokémon',
    path: '/pokemon',
    icon: Gamepad2,
  },
]

export default function Sidebar() {
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark')
      setIsDark(true)
    } else {
      document.documentElement.classList.remove('dark')
      setIsDark(false)
    }
  }, [])

  const toggleTheme = () => {
    const html = document.documentElement
    
    if (html.classList.contains('dark')) {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDark(false)
    } else {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDark(true)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-col border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex h-16 items-center px-4">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
          Weather App
        </h1>
      </div>

      <Separator className="bg-zinc-200 dark:bg-zinc-800" />

      <nav className="flex-1 space-y-4 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-900',
                )
              }
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </NavLink>
          )
        })}

        <Separator className="bg-zinc-200 dark:bg-zinc-800" />

        <Button
          onClick={toggleTheme}
          variant="ghost"
          className="w-full cursor-pointer justify-start gap-3 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-400"
        >
          {isDark ? (
            <>
              <Sun className="h-5 w-5" />
              Modo Claro
            </>
          ) : (
            <>
              <Moon className="h-5 w-5" />
              Modo Escuro
            </>
          )}
        </Button>
      </nav>

      <div className="p-4">
        <Separator className="mb-4 bg-zinc-200 dark:bg-zinc-800" />
        <Button
          onClick={handleLogout}
          className="w-full justify-center gap-3 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </Button>
      </div>
    </aside>
  )
}
