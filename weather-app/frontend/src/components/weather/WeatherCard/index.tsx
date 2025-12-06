import { Cloud, Droplets, Wind, CloudRain } from 'lucide-react'
import type { WeatherLog } from '@/@types'
import { formatDate, formatTemperature } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface WeatherCardProps {
  weather: WeatherLog
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <Card className="mb-8 overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-3xl font-black">
              {weather.location}
            </CardTitle>
            <p className="mt-1 text-blue-100">{formatDate(weather.timestamp)}</p>
          </div>
          <Cloud className="h-16 w-16 text-blue-100" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="mb-6 flex items-end gap-2">
          <span className="text-6xl font-black">
            {formatTemperature(weather.temperature)}
          </span>
          <Badge variant="secondary" className="mb-2 text-lg">
            {weather.weatherCondition}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
            <Droplets className="h-6 w-6" />
            <div>
              <p className="text-sm text-blue-100">Umidade</p>
              <p className="font-black">{weather.humidity}%</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
            <Wind className="h-6 w-6" />
            <div>
              <p className="text-sm text-blue-100">Vento</p>
              <p className="font-black">{weather.windSpeed} km/h</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
            <CloudRain className="h-6 w-6" />
            <div>
              <p className="text-sm text-blue-100">Chuva</p>
              <p className="font-black">{weather.rainProbability}%</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
