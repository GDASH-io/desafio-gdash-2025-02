const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

export function getAuthToken() {
  return localStorage.getItem('auth_token');
}

export function setAuthToken(token: string | null) {
  if (!token) {
    localStorage.removeItem('auth_token');
  } else {
    localStorage.setItem('auth_token', token);
  }
}

export async function apiFetch(input: string, init: RequestInit = {}) {
  const token = getAuthToken();

  const headers = new Headers(init.headers ?? {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = input.startsWith('http')
    ? input
    : `${API_BASE_URL}${input.startsWith('/') ? '' : '/'}${input}`;

  const res = await fetch(url, { ...init, headers });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Erro HTTP ${res.status}`);
  }

  return res;
}