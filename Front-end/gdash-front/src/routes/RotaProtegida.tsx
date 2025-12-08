import { useContext, type JSX } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

export function RotaProtegida({ children }: { children: JSX.Element }) {
  const { usuario } = useContext(AuthContext);

  if (!usuario.token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
