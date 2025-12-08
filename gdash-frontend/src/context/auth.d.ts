export interface UserPayload {
  id: string;
  iat: number;
  exp: number;
  user: {
    id: string;
    email: string;
    name: string;
  }
}

export interface AuthContextType {
  user: UserPayload | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (jwtToken: string) => void;
  logout: () => void;
}
