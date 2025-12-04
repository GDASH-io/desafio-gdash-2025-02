import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/ky";
import type { User } from "@/_types/user";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.get("auth/me")
      .json()
      .then(u => setUser(u as User))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, [])

  if (checking) return null;

  if (!user) 
    return <Navigate to="/auth/sign-in" replace />;

  return children;
}
