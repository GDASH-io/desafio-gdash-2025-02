import { useWeatherInsights } from "@/hooks/useWeather";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import type { Insights } from "@/_types/insights";
import { Cloudy } from "lucide-react";


export function Insights() {
  const { error, isLoading, data } = useWeatherInsights();
  
  return (
    <Card>
      <CardContent className="flex gap-2 items-center py-3" >
        {error && (<p>Erro ao buscar insight</p>)}
        {isLoading && (
          <Skeleton className="h-6 w-lg" />
        )}
        {data && (
          <>
            <Cloudy className="size-4"/>
            <p>{data.summary}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}