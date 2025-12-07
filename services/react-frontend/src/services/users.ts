import api from './api';

export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'user';
}

export interface UpdateUserDto {
  email?: string;
  name?: string;
  role?: 'admin' | 'user';
  isActive?: boolean;
}

export interface UsersResponse {
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const usersService = {
  async getUsers(page = 1, limit = 20): Promise<UsersResponse> {
    const { data } = await api.get<UsersResponse>('/users', {
      params: { page, limit },
    });
    return data;
  },

  async getUser(id: string): Promise<User> {
    const { data } = await api.get<User>(`/users/${id}`);
    return data;
  },

  async createUser(userData: CreateUserDto): Promise<User> {
    const { data } = await api.post<User>('/users', userData);
    return data;
  },

  async updateUser(id: string, userData: UpdateUserDto): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, userData);
    return data;
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};

