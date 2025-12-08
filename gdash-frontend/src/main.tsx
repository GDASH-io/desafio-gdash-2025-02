import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";
import { AuthProvider } from "./context/auth-provider";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/Login";
import ProtectedRoute from "./components/protect-route/ProtectedRoute";
import AuthCallback from "./pages/auth/AuthCallback";
import DashboardPage from "./pages/Dashboard";


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
