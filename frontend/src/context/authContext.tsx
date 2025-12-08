import {
  loginApi,
  registerApi,
  type LoginData,
  type RegisterData,
} from "@/services/authService";
import { fetchUserProfile } from "@/services/usersService";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface User {
  id: string;
  email: string;
  username: string;
}

// Métodos e atributos que pode ser acessados via useAuth
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (loginData: LoginData) => Promise<boolean>;
  register: (registerData: RegisterData) => Promise<void>;
  logout: () => void;
}

// Valor de referência para acessar contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Receber outros elementos
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const user = await fetchUserProfile();
        setUser({
          id: user._id,
          email: user.email,
          username: user.name,
        });
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (userLoginData: LoginData) => {
    const loginApiResponseData = await loginApi(userLoginData);

    localStorage.setItem("token", loginApiResponseData.token);

    const profile = await fetchUserProfile();

    setUser({
      id: profile._id,
      email: profile.email,
      username: profile.name,
    });

    return true; // <- ESSENCIAL
  };

  const register = async (userRegisterData: RegisterData) => {
    await registerApi(userRegisterData);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
