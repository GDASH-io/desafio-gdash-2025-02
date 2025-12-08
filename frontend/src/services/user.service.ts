import api from './api';

export interface User {
  _id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
}

export interface UpdateUserDto {
  email?: string;
  name?: string;
  password?: string;
}

export const userService = {
  async create(data: CreateUserDto): Promise<User> {
    const response = await api.post('/api/users', data);
    return response.data;
  },

  async getProfile(): Promise<User> {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      const response = await api.get(`/api/users/${userData.id}`);
      return response.data;
    }
    throw new Error('No user logged in');
  },

  async update(id: string, data: UpdateUserDto): Promise<User> {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/api/users/${id}`);
  },
};
