export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface WeatherLog {
  id: string
  location: string
  latitude: number
  longitude: number
  temperature: number
  humidity: number
  windSpeed: number
  weatherCondition: string
  rainProbability: number
  timestamp: string
  collectedAt: string
}

export interface WeatherInsight {
  averageTemperature: number
  averageHumidity: number
  mostCommonCondition: string
  totalLogs: number
}

export interface Pokemon {
  id: number
  name: string
  image: string
  sprites?: {
    other?: {
      'official-artwork'?: {
        front_default?: string
      }
    }
  }
  types: Array<{
    type: {
      name: string
    }
  }>
  height: number
  weight: number
  stats: Array<{
    base_stat: number
    stat: {
      name: string
    }
  }>
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  password?: string
}

export interface CreateUserRequest {
  name: string
  email: string
  password: string
}
