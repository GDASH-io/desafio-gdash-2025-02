import { createContext } from "react";
import type { AuthResponse } from "../services/auth.service";

export interface AuthContextType {
    user: AuthResponse['user'] | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    loading: boolean;
}


export const AuthContext = createContext<AuthContextType | undefined>(undefined);