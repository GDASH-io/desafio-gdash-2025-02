import { useContext, type JSX } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

export function RotaProtegida({ children }: { children: JSX.Element }) {
  const { usuario } = useContext(AuthContext);
  const location = useLocation();

  const rotasPublicas = ["/", "/explorer"];

  // Se não está logado
  if (!usuario.token) {
    // Pode acessar rotas públicas
    if (rotasPublicas.includes(location.pathname)) {
      return children;
    }

    // Bloqueia rotas protegidas
    return <Navigate to="/" replace />;
  }

  // Se está logado e tenta acessar / ou /explorer, manda pro dashboard
  if (rotasPublicas.includes(location.pathname)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Caso normal: rota protegida e usuário autenticado
  return children;
}
