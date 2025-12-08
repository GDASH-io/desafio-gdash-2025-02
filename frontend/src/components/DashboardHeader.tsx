import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LogOut, RefreshCw } from 'lucide-react';
import { TemperatureUnitSelector } from './weather/TemperatureUnitSelector';
import { useUserProfile } from '@/hooks/useUserQueries';

interface DashboardHeaderProps {
  location: string;
  onRefresh: () => void;
  onLogout: () => void;
}

export function DashboardHeader({ location, onRefresh, onLogout }: DashboardHeaderProps) {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const { data: user } = useUserProfile();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userName = user?.name || 'Usuário';

  const pageTitle = routeLocation.pathname === '/profile' 
    ? 'Meu Perfil' 
    : 'GDASH Weather Dashboard';

  const subtitle = routeLocation.pathname === '/profile'
    ? 'Gerencie suas informações'
    : location;

  return (
    <header className="w-full flex items-center justify-between py-3 px-4 md:px-6 bg-white/60 backdrop-blur-sm rounded-lg shadow-sm mb-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-sm md:text-base font-semibold text-gray-900 leading-tight">
            {pageTitle}
          </h1>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <TemperatureUnitSelector />
        
        <Button 
          variant="ghost" 
          onClick={onRefresh} 
          title="Atualizar dados"
          className="hidden h-11 sm:flex"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>

        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          title="Ver perfil"
        >
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
            {getInitials(userName)}
          </div>
          <span className="hidden md:inline text-sm font-medium text-gray-700">
            {userName.split(' ')[0]}
          </span>
        </button>

        <Button variant="ghost" onClick={onLogout} className="flex h-11 items-center gap-2">
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline text-sm">Sair</span>
        </Button>
      </div>
    </header>
  );
}