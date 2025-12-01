import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import type { ReactNode } from "react";

interface CardCurrentWeatherInfoProps {
  title: string
  children: ReactNode
}

export function CardCurrentWeatherInfo({title, children}: CardCurrentWeatherInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-between">
        {children}
      </CardContent>
    </Card>
  )
}