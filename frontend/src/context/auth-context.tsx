import type { User } from "@/_types/user";
import { api } from "@/lib/ky";
import { createContext, useState } from "react";

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function logout() {
    try {
      await api.post("auth/logout", { credentials: "include" });
    } catch (err) {
      console.error(err);
    }

    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
