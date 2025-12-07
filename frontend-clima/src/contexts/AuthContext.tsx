import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
interface User {
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  signIn: (token: string, userData: User) => void;
  signOut: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("weather_token");
    const storedUser = localStorage.getItem("weather_user");

    if (storedToken && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const signIn = (token: string, userData: User) => {
    localStorage.setItem("weather_token", token);
    localStorage.setItem("weather_user", JSON.stringify(userData));
    setUser(userData);
  };

  const signOut = () => {
    localStorage.removeItem("weather_token");
    localStorage.removeItem("weather_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        signIn,
        signOut,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
