import { useState, useEffect } from 'react'
import { getWeatherLogs, getWeatherInsights, exportWeatherCSV, exportWeatherXLSX } from '@/services/weather.service'
import type { WeatherLog, WeatherInsight } from '@/@types'
import Sidebar from '@/components/sidebar'
import WeatherCard from '@/components/weather/WeatherCard'
import WeatherChart from '@/components/weather/WeatherChart'
import WeatherInsights from '@/components/weather/WeatherInsights'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FileDown } from 'lucide-react'

export default function Dashboard() {
  const [weatherLogs, setWeatherLogs] = useState<WeatherLog[]>([])
  const [insights, setInsights] = useState<WeatherInsight | null>(null)
  const [logsLoading, setLogsLoading] = useState(true)
  const [insightsLoading, setInsightsLoading] = useState(true)

  const fetchWeatherLogs = async () => {
    try {
      const logs = await getWeatherLogs()
      setWeatherLogs(logs)
    } catch (error) {
      console.error('Erro ao buscar logs:', error)
    } finally {
      setLogsLoading(false)
    }
  }

  const fetchInsights = async () => {
    try {
      const data = await getWeatherInsights()
      console.log('Insights recebidos:', data)
      setInsights(data)
    } catch (error) {
      console.error('Erro ao buscar insights:', error)
    } finally {
      setInsightsLoading(false)
    }
  }

  useEffect(() => {
    fetchWeatherLogs()
    fetchInsights()

    const interval = setInterval(() => {
      fetchWeatherLogs()
      fetchInsights()
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  const latestWeather = weatherLogs?.[0]

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar />

      <div className="flex-1">
        <main className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-black text-zinc-950 dark:text-zinc-50">Dashboard</h1>
              <p className="mt-2 text-zinc-500 dark:text-zinc-400">
                Monitoramento em tempo real do clima em Niterói, RJ
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={exportWeatherCSV}
                variant="outline"
                className="border-zinc-200 text-zinc-950 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-800"
              >
                <FileDown className="mr-2 h-4 w-4" />
                Exportar CSV
              </Button>
              <Button
                onClick={exportWeatherXLSX}
                className="bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <FileDown className="mr-2 h-4 w-4" />
                Exportar XLSX
              </Button>
            </div>
          </div>

          {logsLoading ? (
            <div className="mb-8 space-y-4">
              <Skeleton className="h-64 w-full bg-zinc-200 dark:bg-zinc-800" />
            </div>
          ) : latestWeather ? (
            <WeatherCard weather={latestWeather} />
          ) : (
            <Alert className="mb-8 border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              <AlertDescription className="text-zinc-950 dark:text-zinc-50">
                Nenhum dado climático encontrado
              </AlertDescription>
            </Alert>
          )}

          {insightsLoading ? (
            <div className="mb-8 grid gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32 w-full bg-zinc-200 dark:bg-zinc-800" />
              ))}
            </div>
          ) : (
            insights && <WeatherInsights insights={insights} />
          )}

          {logsLoading ? (
            <Skeleton className="h-96 w-full bg-zinc-200 dark:bg-zinc-800" />
          ) : (
            weatherLogs && <WeatherChart data={weatherLogs} />
          )}
        </main>
      </div>
    </div>
  )
}
