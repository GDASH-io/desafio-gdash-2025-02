import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Cloud, Users, Compass, LogOut } from 'lucide-react';

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold flex items-center gap-2">
              <Cloud className="w-6 h-6 text-primary" />
              Painel Meteorológico
            </h1>
            <nav className="flex gap-4">
              <Link to="/dashboard">
                <Button
                  variant={isActive('/dashboard') ? 'default' : 'ghost'}
                  size="sm"
                >
                  <Cloud className="w-4 h-4 mr-2" />
                  Painel
                </Button>
              </Link>
              <Link to="/users">
                <Button
                  variant={isActive('/users') ? 'default' : 'ghost'}
                  size="sm"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Usuários
                </Button>
              </Link>
              <Link to="/explorer">
                <Button
                  variant={isActive('/explorer') ? 'default' : 'ghost'}
                  size="sm"
                >
                  <Compass className="w-4 h-4 mr-2" />
                  Explorador
                </Button>
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user?.name || user?.email}
            </span>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
