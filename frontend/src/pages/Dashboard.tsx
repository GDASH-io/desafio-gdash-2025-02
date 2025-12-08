import { useEffect, useState } from 'react'
import { api } from '../lib/api'

type Log = {
  timestamp: string
  location: string
  condition: string
  temperature: number
  humidity: number
  windSpeed: number
  precipitationProbability: number
}

function Dashboard() {
  const [logs, setLogs] = useState<Log[]>([])
  const [insights, setInsights] = useState<any>(null)

  useEffect(() => {
    api.get('/weather/logs?limit=50').then(r => setLogs(r.data))
    api.get('/weather/insights').then(r => setInsights(r.data))
  }, [])

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Registros</div>
          <div className="text-2xl font-semibold">{insights?.count ?? 0}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Temperatura média</div>
          <div className="text-2xl font-semibold">{insights?.avgTemp?.toFixed?.(1) ?? '-'}°C</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Umidade média</div>
          <div className="text-2xl font-semibold">{insights?.avgHumidity?.toFixed?.(0) ?? '-'}%</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Tendência</div>
          <div className="text-2xl font-semibold">{insights?.trend ?? '-'}</div>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-3">
          <div className="font-semibold">Registros recentes</div>
          <div className="flex gap-2">
            <a className="px-3 py-1 rounded bg-gray-200" href={`${import.meta.env.VITE_API_URL}/weather/export.csv`}>CSV</a>
            <a className="px-3 py-1 rounded bg-gray-200" href={`${import.meta.env.VITE_API_URL}/weather/export.xlsx`}>XLSX</a>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2">Data/hora</th>
                <th className="p-2">Local</th>
                <th className="p-2">Condição</th>
                <th className="p-2">Temp</th>
                <th className="p-2">Umidade</th>
                <th className="p-2">Vento</th>
                <th className="p-2">Chuva%</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l, i) => (
                <tr key={i} className="border-t">
                  <td className="p-2">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="p-2">{l.location}</td>
                  <td className="p-2">{l.condition}</td>
                  <td className="p-2">{l.temperature}°C</td>
                  <td className="p-2">{l.humidity}%</td>
                  <td className="p-2">{l.windSpeed} m/s</td>
                  <td className="p-2">{l.precipitationProbability}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
export default Dashboard

