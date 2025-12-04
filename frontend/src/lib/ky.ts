import ky from 'ky';

// TODO: change when containerizing the backend
export const api = ky.create({
  prefixUrl: 'http://localhost:3333/',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: "include"
})