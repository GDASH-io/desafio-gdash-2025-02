import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import WeatherDashboard from './pages/DashboardPage';
import { authService } from './services/auth.service';
import { TemperatureProvider } from './contexts/TemperatureContext';
import { QueryProvider } from './providers/QueryProvider';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Toaster } from '@/components/ui/sonner';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return authService.isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <QueryProvider>
      <TemperatureProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            <Route
              element={
                <PrivateRoute>
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route path="/dashboard" element={<WeatherDashboard />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </TemperatureProvider>
    </QueryProvider>
  );
}

export default App;