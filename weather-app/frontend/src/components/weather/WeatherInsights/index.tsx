import { TrendingUp, Droplets, Cloud, Database } from 'lucide-react'
import type { WeatherInsight } from '@/@types'
import { formatTemperature } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

interface WeatherInsightsProps {
  insights: WeatherInsight
}

export default function WeatherInsights({ insights }: WeatherInsightsProps) {
  const cards = [
    {
      title: 'Temp. Média',
      value: formatTemperature(insights.averageTemperature || 0),
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
    {
      title: 'Umidade Média',
      value: `${(insights.averageHumidity || 0).toFixed(1)}%`,
      icon: Droplets,
      color: 'bg-blue-500',
    },
    {
      title: 'Condição Comum',
      value: insights.mostCommonCondition || 'N/A',
      icon: Cloud,
      color: 'bg-indigo-500',
    },
    {
      title: 'Total de Logs',
      value: (insights.totalLogs || 0).toString(),
      icon: Database,
      color: 'bg-green-500',
    },
  ]

  return (
    <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-muted-foreground">
                    {card.title}
                  </p>
                  <p className="mt-2 text-3xl font-black text-foreground">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`rounded-xl ${card.color} p-3 text-white shadow-lg`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
