import { apiFetch } from './api';
import { getAuthUser } from './auth';

export type CurrentUser = {
  id: string;
  email: string;
  nickname: string;
  createdAt: string;
};

type UsersApiResponse = {
  users: {
    _id: string;
    email: string;
    nickname: string;
    createdAt: string;
  }[];
  totalUsers: number;
  totalPages: number;
  page: number;
  limit: number;
};

export async function getAllUsers(): Promise<CurrentUser[]> {
  const res = await apiFetch('/users', {
    method: 'GET',
  });

  if (!res.ok) {
    throw new Error('Não foi possível carregar a lista de usuários.');
  }

  const data = (await res.json()) as UsersApiResponse;

  return (data.users ?? []).map(u => ({
    id: u._id,
    email: u.email,
    nickname: u.nickname,
    createdAt: u.createdAt,
  }));
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const authUser = getAuthUser();
  if (authUser) {
    return {
      id: authUser.id,
      email: authUser.email,
      nickname: authUser.nickname,
      createdAt: authUser.createdAt ?? new Date().toISOString(),
    };
  }

  const all = await getAllUsers();
  if (!all.length) {
    throw new Error('Usuário não encontrado.');
  }
  return all[0];
}

export async function updateCurrentUser(
  id: string,
  payload: { nickname?: string; password?: string; email?: string },
) {
  const res = await apiFetch(`/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message ?? 'Erro ao atualizar usuário.');
  }

  const updated = await res.json();

  const authUser = getAuthUser();
  if (authUser && updated?._id) {
    const newUser = {
      id: updated._id,
      email: updated.email,
      nickname: updated.nickname,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
    const { setAuthUser } = await import('./auth');
    setAuthUser(newUser);
  }

  return updated;
}

export async function deleteCurrentUser(id: string) {
  const res = await apiFetch(`/users/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message ?? 'Erro ao excluir usuário.');
  }
}