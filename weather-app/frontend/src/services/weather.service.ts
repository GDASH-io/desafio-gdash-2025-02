import { api } from './api'
import type { WeatherLog, WeatherInsight } from '@/@types'
import { useAuthStore } from '@/store/auth'

export async function getWeatherLogs(): Promise<WeatherLog[]> {
  const response = await api.get<{ weatherLogs: WeatherLog[] }>('/weather/logs')
  return response.data.weatherLogs
}

export async function getWeatherInsights(): Promise<WeatherInsight> {
  const response = await api.get<{ insights: WeatherInsight }>('/weather/insights')
  return response.data.insights
}

export function exportWeatherCSV(): void {
  const token = useAuthStore.getState().token
  const url = `${import.meta.env.VITE_API_URL}/weather/export/csv`
  
  fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  .then(response => response.blob())
  .then(blob => {
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = 'weather-data.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  })
  .catch(error => {
    console.error('Erro ao exportar CSV:', error)
    alert('Erro ao exportar CSV')
  })
}

export function exportWeatherXLSX(): void {
  const token = useAuthStore.getState().token
  const url = `${import.meta.env.VITE_API_URL}/weather/export/xlsx`
  
  fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  .then(response => response.blob())
  .then(blob => {
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = 'weather-data.xlsx'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  })
  .catch(error => {
    console.error('Erro ao exportar XLSX:', error)
    alert('Erro ao exportar XLSX')
  })
}
