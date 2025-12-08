import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface User {
  id: string;
  name: string;
  email: string;
}

export const useUser = create(
  persist<{
    user: User | null;
    access_token: string | null;
    setUser: (user: User | null) => void;
  }>(
    (set) => ({
      user: null,
      access_token: null,
      setUser: (data: any) => {
        if (!data || !data.access_token || !data.user) return; // Adiciona verificação para evitar erros

        localStorage.setItem("access_token", data.access_token);

        set({
          user: {
            ...data.user,
          },
          access_token: data.access_token,
        });
      },
    }),
    {
      name: "user-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
