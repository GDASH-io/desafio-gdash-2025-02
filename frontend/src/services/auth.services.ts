import { api } from "./api";

export const login = async (email: string, password: string) => {
  const data = api.post("/users/signin", { email, password });
  return data;
};
