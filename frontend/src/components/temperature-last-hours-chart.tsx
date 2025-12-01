import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent, CardDescription, CardHeader,
  CardTitle
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { Weather } from "@/_types/weather"
import { getLastHours } from "@/utils/get-last-hours"

interface TemperatureLastHoursProps {
  weather: Weather[]
}

const chartConfig = {
  temp: {
    label: "Temperatura",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export function TemperatureLastHours({ weather }: TemperatureLastHoursProps) {
  const last24hours = getLastHours(24);

  const chartData = last24hours.map(hoursInfo => {
    const found = weather.find(entry => {
      const entryHour = new Date(entry.created_at);
      return (
        entryHour.getHours() === hoursInfo.timestamp.getHours() &&
        entryHour.getDate() === hoursInfo.timestamp.getDate() 
      )
    });

    return {
      hour: hoursInfo.label,
      temp: found ? found.temperature : null,
    }
  }).sort((a, b) => a.hour.localeCompare(b.hour))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Temperatura nas ultimas 24 horas</CardTitle>
        <CardDescription>00h - 23h</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <AreaChart
            accessibilityLayer
            data={chartData}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              interval={1}
              padding={{ left: 12, right: 12}}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Area
              dataKey="temp"
              type="monotone"
              fill="var(--color-temp)"
              fillOpacity={0.4}
              stroke="var(--color-temp)"
              connectNulls={true}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
