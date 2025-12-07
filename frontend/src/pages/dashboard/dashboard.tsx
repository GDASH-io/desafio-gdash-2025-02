import { CardCurrentWeatherInfo } from "@/components/card-current-weather-info";
import { Header } from "@/components/header";
import { Insights } from "@/components/insights";
import { MonthWeatherChartSummary } from "@/components/month-weather-chart-summary";
import { TemperatureLastHours } from "@/components/temperature-last-hours-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { WeekSummaryBarChart } from "@/components/week-summary-bar-chart";
import { useCurrentWeather, useWeatherHistoryMonth, useWeatherHistoryWeek, useWeatherHourlyToday } from "@/hooks/useWeather";
import { CloudRainWind, Droplets, Thermometer, Wind } from "lucide-react";

export function Dashboard() {
  const weatherResponse = useCurrentWeather();
  const weatherLast24HoursResponse = useWeatherHourlyToday();
  const weatherWeekResponse = useWeatherHistoryWeek();
  const weatherMonthResponse = useWeatherHistoryMonth();

  const weekTemperature = weatherWeekResponse.data?.map(({ day, avgTemperature}) => ({ day, avgUnit: avgTemperature})) ?? []
  const weekHumidity = weatherWeekResponse.data?.map(({ day, avgHumidity}) => ({ day, avgUnit: avgHumidity})) ?? []

  const weatherLast24Hours = weatherLast24HoursResponse.data ?? []
  const weatherMonth = weatherMonthResponse.data?.map(({ 
    weekStart,
    avgTemperature,
    avgHumidity,
    avgWindSpeed 
  }) => ({ weekStart, avgTemperature, avgHumidity, avgWindSpeed })) ?? []

  return (
    <div className="min-h-screen">
      <Header />
      <div className="px-8 py-4 space-y-6">
        <h1 className="text-3xl font-bold mb-6">Dashboard Climático</h1>

        <Insights />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <CardCurrentWeatherInfo title="Temperatura atual">
              {weatherResponse.isLoading && (
                <Skeleton className="h-8 w-12" />
              )}
              {weatherResponse.data && (
                <>
                  <p className="text-2xl font-semibold">{weatherResponse.data.temperature} °C</p>
                  <Thermometer className="size-8" />
                </>
              )}
          </CardCurrentWeatherInfo>

          <CardCurrentWeatherInfo title="Condição">
              {weatherResponse.isLoading && (
                <Skeleton className="h-8 w-24" />
              )}
              {weatherResponse.data && (
                <p className="text-2xl font-semibold">{weatherResponse.data.condition}</p>
              )}
          </CardCurrentWeatherInfo>

          <CardCurrentWeatherInfo title="Probabilidade de chuva">
              {weatherResponse.isLoading && (
                <Skeleton className="h-8 w-12" />
              )}
              {weatherResponse.data && (
                <>
                  <p className="text-2xl font-semibold">{weatherResponse.data.rain_probability} %</p>
                  <CloudRainWind className="size-8" />
                </>
              )}
          </CardCurrentWeatherInfo>
          
          <CardCurrentWeatherInfo title="Umidade">
              {weatherResponse.isLoading && (
                <Skeleton className="h-8 w-12" />
              )}
              {weatherResponse.data && (
                <>
                  <p className="text-2xl font-semibold">{weatherResponse.data.humidity} %</p>
                  <Droplets className="size-8" />
                </>
              )}
          </CardCurrentWeatherInfo>

          <CardCurrentWeatherInfo title="Velocidade do vento">
              {weatherResponse.isLoading && (
                <Skeleton className="h-8 w-12" />
              )}
              {weatherResponse.data && (
                <>
                  <p className="text-2xl font-semibold">{weatherResponse.data.wind_speed.toFixed(2)} Km/h</p>
                  <Wind className="size-8" />
                </>
              )}
          </CardCurrentWeatherInfo>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <TemperatureLastHours weather={weatherLast24Hours} />

          <WeekSummaryBarChart title="temperatura" colorVariant="1" weekSummary={weekTemperature} />
          <WeekSummaryBarChart title="umidade" colorVariant="3" weekSummary={weekHumidity} />
          
          <MonthWeatherChartSummary data={weatherMonth} />
        </div>
      </div>
    </div>
  );
}