import axios from "axios";
export interface User {
  _id?: string;
  name: string;
  email: string;
}

const API_URL = "http://localhost:3000/api/users"; 

export const userService = {
  list: async () => {
    const res = await axios.get<User[]>(API_URL);
    return res;
  },

  create: async (user: User & { password?: string }) => {
    const res = await axios.post<User>(API_URL, user);
    return res.data;
  },

  update: async (id: string, user: User & { password?: string }) => {
    const res = await axios.put<User>(`${API_URL}/${id}`, user);
    return res.data;
  },

  remove: async (id?: string) => {
    if (!id) throw new Error("ID é obrigatório para remover usuário");
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  },
};
