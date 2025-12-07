import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Users from './components/Users';
import SoccerExplorer from './components/SoccerExplorer';
import { Toaster } from './components/ui/toaster';
import { Button } from './components/ui/button';
import { CloudRain, Users as UsersIcon, Trophy, LogOut } from 'lucide-react';
import './index.css';

function Navigation() {
  const location = useLocation();
  const [, setToken] = useState(localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    window.location.href = '/';
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: CloudRain },
    { path: '/users', label: 'Usuários', icon: UsersIcon },
    { path: '/explorer', label: 'Futebol', icon: Trophy },
  ];

  return (
    <nav className="bg-card border-b border-border px-4 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            Weather Dashboard
          </h1>
          <div className="flex gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    className={`gap-2 ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </nav>
  );
}

function ProtectedRoutes() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="w-full">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/explorer" element={<SoccerExplorer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    setToken(storedToken);

    document.documentElement.classList.add('dark');
  }, []);

  const handleLoginSuccess = (newToken: string) => {
    setToken(newToken);
  };

  return (
    <BrowserRouter>
      <Toaster />
      {token ? (
        <ProtectedRoutes />
      ) : (
        <Routes>
          <Route path="*" element={<Login onLoginSuccess={handleLoginSuccess} />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
