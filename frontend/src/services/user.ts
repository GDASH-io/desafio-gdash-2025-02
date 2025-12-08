import { api } from "./api";

export const createUser = async (body: {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
}) => {
  const { data } = await api.post("/user", body);

  return data;
};

export const listUser = async () => {
  const { data } = await api.get("/user");

  return data;
};

export const listUserByid = async (id: string) => {
  const { data } = await api.get("/user/" + id);

  return data;
};

export const deleteUser = async (id: string) => {
  const { data } = await api.delete("/user/delete/" + id);

  return data;
};

export const updateUser = async (body: {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
}) => {
  const { data } = await api.put("/user/update", body);

  return data;
};
