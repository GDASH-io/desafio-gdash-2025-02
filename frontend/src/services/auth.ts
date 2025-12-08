import { api } from "./api";

export const login = async (body: { username: string; password: string }) => {
  const { data } = await api.post("/auth/login", body);

  return data;
};
