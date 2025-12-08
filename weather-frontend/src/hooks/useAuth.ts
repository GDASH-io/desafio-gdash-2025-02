import { useState } from "react";
import { login, getToken } from "../service/auth";

export function useAuth() {
  const [loading, setLoading] = useState(false);

  async function signIn(email: string, password: string) {
    setLoading(true);
    try {
      await login(email, password);
    } finally {
      setLoading(false);
    }
  }

  function isAuthenticated() {
    return !!getToken();
  }

  return { signIn, isAuthenticated, loading };
}
