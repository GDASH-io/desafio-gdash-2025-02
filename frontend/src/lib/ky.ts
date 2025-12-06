import ky from 'ky';

const API_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3333/';

export const api = ky.create({
  prefixUrl: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: "include"
})