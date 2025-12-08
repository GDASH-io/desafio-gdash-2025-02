import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";
import { jwtDecode } from "jwt-decode";
import { AuthContext } from "./auth-context";
import type { AuthContextType, UserPayload } from "./auth";
interface AuthProviderProps {
  children: ReactNode; 
}



export const AuthProvider = ({ children }: AuthProviderProps) => {
  // Estados tipados
  const [user, setUser] = useState<UserPayload | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("token");

      if (storedToken) {
        try {
          // Usamos o tipo genérico no jwtDecode para garantir o formato do retorno
          const decodedUser = jwtDecode<UserPayload>(storedToken);
          if (decodedUser.exp * 1000 > Date.now()) {
            setUser(decodedUser);
            setToken(storedToken);
          } else {
            localStorage.removeItem("token");
          }
        } catch (error) {
          console.error("Erro ao decodificar token. Removendo...", error);
          localStorage.removeItem("token");
        }
      }
    } catch (e) {
      console.error("Erro inesperado no useEffect do AuthProvider:", e);
    } finally {
      setLoading(false);
    }

    return () => {
      console.log("AuthProvider UNMOUNTED.");
    };
  }, []);

  const login = useCallback((jwtToken: string): void => {
    try {
      localStorage.setItem("token", jwtToken);
      const decodedUser = jwtDecode<UserPayload>(jwtToken);
      setUser(decodedUser);
      setToken(jwtToken);
    } catch (error) {
      console.error("Erro ao fazer login: token inválido", error);
    }
  }, []);

  const logout = useCallback((): void => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: !!user,
      loading,
      login,
      logout,
    }),
    [user, token, login, logout, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
