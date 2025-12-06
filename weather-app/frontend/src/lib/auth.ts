import { jwtDecode } from 'jwt-decode'

interface JWTPayload {
  sub: string
  iat: number
  exp: number
}

export function getCurrentUserId(): string | null {
  const token = localStorage.getItem('token')
  if (!token) return null

  try {
    const decoded = jwtDecode<JWTPayload>(token)
    return decoded.sub
  } catch {
    return null
  }
}
