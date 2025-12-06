import { api } from '@/services/api'
import type { User, UpdateUserRequest } from '@/@types'

export async function getUsers(): Promise<User[]> {
  const response = await api.get<{ users: User[] }>('/users')
  return response.data.users
}

export async function getUserById(userId: string): Promise<User> {
  const response = await api.get<{ user: User }>(`/users/${userId}`)
  return response.data.user
}

export async function updateUser(userId: string, data: UpdateUserRequest): Promise<User> {
  const response = await api.put<{ user: User }>(`/users/${userId}`, data)
  return response.data.user
}

export async function deleteUser(userId: string): Promise<void> {
  await api.delete(`/users/${userId}`)
}
