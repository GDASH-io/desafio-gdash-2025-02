import { api } from '@/services/api'
import type { LoginCredentials, AuthResponse, CreateUserRequest, User } from '@/@types'

export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/login', credentials)
  return response.data
}

export async function registerUser(data: CreateUserRequest): Promise<{ user: User }> {
  const response = await api.post<{ user: User }>('/users', data)
  return response.data
}
