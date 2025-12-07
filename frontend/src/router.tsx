import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/Layout/AppLayout';
import { LoginPage } from './pages/login/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { WeatherLogsPage } from './pages/weather/WeatherLogsPage';
import { InsightsPage } from './pages/insights/InsightsPage';
import { UsersPage } from './pages/users/UsersPage';
import { PokePage } from './pages/pokemon/PokePage';
import { StarWarsPage } from './pages/starwars/StarWarsPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'weather',
        element: <WeatherLogsPage />,
      },
      {
        path: 'insights',
        element: <InsightsPage />,
      },
      {
        path: 'pokemons',
        element: <PokePage />
      },
      {
        path: 'starwars',
        element: <StarWarsPage />,
      },
      {
        path: 'users',
        element: (
          <ProtectedRoute requireAdmin>
            <UsersPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
