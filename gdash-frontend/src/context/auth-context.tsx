import { createContext, useContext } from "react";
interface UserPayload {
  iat: number;
  exp: number;

  id: string;
  email: string;
  name: string;
}
interface AuthContextType {
  user: UserPayload | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (jwtToken: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};
