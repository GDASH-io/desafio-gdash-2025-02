import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { DashboardHeader } from '@/components/DashboardHeader';
import { authService } from '@/services/auth.service';
import { useRefreshWeather } from '@/hooks/useWeatherQueries';
import { useUserProfile } from '@/hooks/useUserQueries';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

export function DashboardLayout() {
  const navigate = useNavigate();
  const refreshWeather = useRefreshWeather();
  const { data: user, isLoading } = useUserProfile();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    authService.logout();
    toast.success('Logout realizado', {
      description: 'Até logo!',
    });
    navigate('/login');
  };

  const handleRefresh = () => {
    refreshWeather();
    toast.success('Dados atualizados!', {
      description: 'Os dados do clima foram atualizados.',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader 
          location={user?.name || 'Usuário'} 
          onRefresh={handleRefresh} 
          onLogout={() => setShowLogoutDialog(true)} 
        />

        <Outlet />
      </div>

      <ConfirmDialog
        open={showLogoutDialog}
        onOpenChange={setShowLogoutDialog}
        title="Confirmar Logout"
        description="Tem certeza que deseja sair da sua conta?"
        confirmText="Sair"
        cancelText="Cancelar"
        onConfirm={handleLogout}
        variant="default"
      />
    </div>
  );
}