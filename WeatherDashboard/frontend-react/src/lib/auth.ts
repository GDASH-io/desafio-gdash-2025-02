import { apiFetch, setAuthToken } from './api';

const USER_KEY = 'weather-dashboard:user';

export type AuthUser = {
  id: string;
  email: string;
  nickname: string;
  createdAt?: string;
  updatedAt?: string;
};

export function setAuthUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

export function getAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && data.message === 'Invalid credentials') {
      throw new Error('Invalid credentials');
    }
    throw new Error(data.message ?? 'Falha ao entrar');
  }

  const data = await res.json();

  if (data.access_token) {
    setAuthToken(data.access_token);
  }

  if (data.user?._id) {
    setAuthUser({
      id: data.user._id,
      email: data.user.email,
      nickname: data.user.nickname,
      createdAt: data.user.createdAt,
      updatedAt: data.user.updatedAt,
    });
  }

  return data;
}

export async function registerUser(email: string, password: string, nickname: string) {
  const res = await apiFetch('/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, nickname }),
  });

  const data = await res.json();
  return data;
}