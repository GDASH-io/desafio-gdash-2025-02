import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"


interface MonthWeatherChartSummaryDataType {
  data: {
    weekStart: string,
    avgTemperature: number,
    avgHumidity: number,
    avgWindSpeed: number,
  }[]
}


const chartConfig = {
  temperature: {
    label: "temperatura",
    color: "var(--chart-1)",
  },
  humidity: {
    label: "umidade",
    color: "var(--chart-3)",
  },
  windSpeed: {
    label: "vel. vento",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export function MonthWeatherChartSummary({ data }: MonthWeatherChartSummaryDataType) {
  const monthMap: Record<number, string> = {
    0: "S-1",
    1: "S-2",
    2: "S-3",
    3: "S-4",
  }
  const chartData = data.map((w, index) => ({
    week: monthMap[index],
    temperature: w.avgTemperature,
    humidity: w.avgHumidity,
    windSpeed: w.avgWindSpeed,
  }))


  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo mensal</CardTitle>
        <CardDescription>semana 1 - semana 4</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="week"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar dataKey="temperature" fill="var(--color-temperature)" radius={4} />
            <Bar dataKey="humidity" fill="var(--color-humidity)" radius={4} />
            <Bar dataKey="windSpeed" fill="var(--color-windSpeed)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
