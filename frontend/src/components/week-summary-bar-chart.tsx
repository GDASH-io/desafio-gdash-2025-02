import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface WeekSummaryBarChartProps {
  title: string,
  colorVariant: string
  weekSummary: {
    day: string,
    avgUnit: number,
  }[]
}

const chartConfig = (title: string, colorVariant: string) => ({
  value: {
    label: title,
    color: `var(--chart-${colorVariant})`,
  },
});

export function WeekSummaryBarChart({weekSummary, title, colorVariant}: WeekSummaryBarChartProps) {
  const weekMap: Record<number, string> = {
    0: "dom",
    1: "seg",
    2: "ter",
    3: "qua",
    4: "qui",
    5: "sex",
    6: "sab",
  }
  const charData = weekSummary.map((d, index) => ({
    day: weekMap[index],
    value: d.avgUnit ?? 0
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Média da {title} na ultima semana</CardTitle>
        <CardDescription>dom - sab</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig(title, colorVariant)}>
          <BarChart accessibilityLayer data={charData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="value" fill="var(--color-value)" radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
