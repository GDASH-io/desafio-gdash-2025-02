import api from './api';

export interface User {
  _id: string;
  email: string;
  name?: string;
  active: boolean;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name?: string;
}

export interface UpdateUserDto {
  email?: string;
  password?: string;
  name?: string;
  active?: boolean;
}

export const usersService = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/api/users');
    return response.data;
  },
  
  getById: async (id: string): Promise<User> => {
    const response = await api.get<User>(`/api/users/${id}`);
    return response.data;
  },
  
  create: async (data: CreateUserDto): Promise<User> => {
    const response = await api.post<User>('/api/users', data);
    return response.data;
  },
  
  update: async (id: string, data: UpdateUserDto): Promise<User> => {
    const response = await api.patch<User>(`/api/users/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/users/${id}`);
  },
};

