"use client"

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { fetchWeather } from '@/api/weatherClientAll'

interface TransformedHourlyData {
  date: string
  temperature: number
  humidity: number
  apparentTemperature: number
  rain: number
  precipitationProbability: number
  dewPoint: number
  pressure: number
  windSpeed: number
  windSpeed80m: number
  cloudCover: number
}

interface TransformedDailyData {
  date: string
  maxTemp: number
  minTemp: number
  maxApparentTemp: number
  minApparentTemp: number
  maxWindSpeed: number
}

interface CurrentWeather {
  time: string
  temperature: number
  humidity: number
  apparentTemperature: number
  windSpeed: number
  rain: number
}

interface WeatherData {
  _id: string
  timestamp: string
  latitude: number
  longitude: number
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    wind_speed_10m: number
    rain: number
    [key: string]: any
  }
  hourly: {
    date: string[]
    temperature_2m: number[]
    relative_humidity_2m: number[]
    apparent_temperature: number[]
    rain: number[]
    precipitation_probability: number[]
    dew_point_2m: number[]
    surface_pressure: number[]
    wind_speed_10m: number[]
    wind_speed_80m: number[]
    cloud_cover_high: number[]
    [key: string]: any
  }
  daily: {
    date: string[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    apparent_temperature_max: number[]
    apparent_temperature_min: number[]
    wind_speed_10m_max: number[]
    [key: string]: any
  }
  createdAt: string
  updatedAt: string
  __v: number
}

const CustomTooltip = ({ active, payload, label, isDaily = false }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
          {isDaily
            ? new Date(label).toLocaleDateString('pt-BR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })
            : new Date(label).toLocaleString('pt-BR', {
              weekday: 'long',
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
        </p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4 mb-1 last:mb-0">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {entry.name}
              </span>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {typeof entry.value === 'number'
                ? entry.value.toFixed(1) + (entry.dataKey === 'humidity' || entry.dataKey === 'precipitationProbability' || entry.dataKey === 'cloudCover' ? '%' :
                  entry.dataKey === 'pressure' ? ' hPa' :
                    entry.dataKey === 'rain' ? ' mm' :
                      entry.dataKey === 'windSpeed' || entry.dataKey === 'windSpeed80m' || entry.dataKey === 'maxWindSpeed' ? ' km/h' : '°C')
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

const getLatestHourlyData = (hourlyData: TransformedHourlyData[]): TransformedHourlyData | null => {
  if (!hourlyData || hourlyData.length === 0) return null

  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

  const sortedData = [...hourlyData].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  for (const data of sortedData) {
    const dataTime = new Date(data.date)
    if (dataTime <= now && dataTime >= oneHourAgo) {
      return data
    }
  }

  return sortedData[0] || null
}

const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / 60000)

  if (diffMinutes < 60) {
    return `Há ${diffMinutes} minuto${diffMinutes !== 1 ? 's' : ''}`
  } else if (diffMinutes < 120) {
    return 'Há 1 hora'
  } else {
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

export default function WeatherChart() {
  const [hourlyData, setHourlyData] = useState<TransformedHourlyData[]>([])
  const [dailyData, setDailyData] = useState<TransformedDailyData[]>([])
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedChartType, setSelectedChartType] = useState<string>('line')
  const [activeChart, setActiveChart] = useState<string>('temperature')
  const [activeDailyChart, setActiveDailyChart] = useState<string>('maxTemp')
  const [latestHourlyData, setLatestHourlyData] = useState<TransformedHourlyData | null>(null)
  
  const [selectedHourlyDate, setSelectedHourlyDate] = useState<Date | undefined>(new Date())
  const [selectedDailyDate, setSelectedDailyDate] = useState<Date | undefined>(new Date())
  const [selectedComparisonDate, setSelectedComparisonDate] = useState<Date | undefined>(new Date())
  
  const [availableDates, setAvailableDates] = useState<Date[]>([])

  useEffect(() => {
    if (hourlyData.length > 0) {
      const latestData = getLatestHourlyData(hourlyData)
      setLatestHourlyData(latestData)
    }
  }, [hourlyData])

  useEffect(() => {
    if (hourlyData.length > 0) {
      const uniqueDates = Array.from(
        new Set(
          hourlyData.map(item => {
            const date = new Date(item.date)
            return new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString()
          })
        )
      ).map(dateStr => new Date(dateStr))
        .filter(date => !isNaN(date.getTime()))
        .sort((a, b) => b.getTime() - a.getTime()) 

      setAvailableDates(uniqueDates)

      if (uniqueDates.length > 0) {
        const mostRecentDate = uniqueDates[0]
        if (!selectedHourlyDate) setSelectedHourlyDate(mostRecentDate)
        if (!selectedDailyDate) setSelectedDailyDate(mostRecentDate)
        if (!selectedComparisonDate) setSelectedComparisonDate(mostRecentDate)
      }
    }
  }, [hourlyData])

  const transformWeatherData = useCallback((data: WeatherData[]) => {
    if (!data || data.length === 0) {
      console.error('Nenhum dado recebido')
      return
    }

    const weatherData = data[0]

    if (!weatherData.hourly || !weatherData.hourly.date) {
      console.error('Dados horários ausentes ou mal formatados')
      return
    }

    const hourlyTransformed: TransformedHourlyData[] = []
    const hourly = weatherData.hourly

    for (let i = 0; i < hourly.date.length; i++) {
      hourlyTransformed.push({
        date: hourly.date[i],
        temperature: hourly.temperature_2m?.[i] || 0,
        humidity: hourly.relative_humidity_2m?.[i] || 0,
        apparentTemperature: hourly.apparent_temperature?.[i] || 0,
        rain: hourly.rain?.[i] || 0,
        precipitationProbability: hourly.precipitation_probability?.[i] || 0,
        dewPoint: hourly.dew_point_2m?.[i] || 0,
        pressure: hourly.surface_pressure?.[i] || 0,
        windSpeed: hourly.wind_speed_10m?.[i] || 0,
        windSpeed80m: hourly.wind_speed_80m?.[i] || 0,
        cloudCover: hourly.cloud_cover_high?.[i] || 0,
      })
    }

    const dailyTransformed: TransformedDailyData[] = []
    const daily = weatherData.daily

    if (daily && daily.date && daily.date.length > 0) {
      for (let i = 0; i < daily.date.length; i++) {
        dailyTransformed.push({
          date: daily.date[i],
          maxTemp: daily.temperature_2m_max?.[i] || 0,
          minTemp: daily.temperature_2m_min?.[i] || 0,
          maxApparentTemp: daily.apparent_temperature_max?.[i] || 0,
          minApparentTemp: daily.apparent_temperature_min?.[i] || 0,
          maxWindSpeed: daily.wind_speed_10m_max?.[i] || 0,
        })
      }
    }

    const latestHourly = getLatestHourlyData(hourlyTransformed)

    const current = latestHourly ? {
      time: latestHourly.date,
      temperature: latestHourly.temperature || 0,
      humidity: latestHourly.humidity || 0,
      apparentTemperature: latestHourly.apparentTemperature || 0,
      windSpeed: latestHourly.windSpeed || 0,
      rain: latestHourly.rain || 0,
    } : {
      time: weatherData.current?.time || new Date().toISOString(),
      temperature: weatherData.current?.temperature_2m || 0,
      humidity: weatherData.current?.relative_humidity_2m || 0,
      apparentTemperature: weatherData.current?.apparent_temperature || 0,
      windSpeed: weatherData.current?.wind_speed_10m || 0,
      rain: weatherData.current?.rain || 0,
    }

    setHourlyData(hourlyTransformed)
    setDailyData(dailyTransformed)
    setCurrentWeather(current)
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        console.log('Carregando dados...')
        const data = await fetchWeather()
        console.log('Dados recebidos:', data)

        if (Array.isArray(data)) {
          transformWeatherData(data as WeatherData[])
        } else {
          transformWeatherData([data as WeatherData])
        }
      } catch (err) {
        console.error('Erro ao carregar dados:', err)
        setError('Falha ao carregar dados meteorológicos')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [transformWeatherData])

  const chartConfigs = useMemo(() => ({
    temperature: {
      name: 'Temperatura',
      color: '#ef4444',
      unit: '°C',
      dataKey: 'temperature'
    },
    humidity: {
      name: 'Umidade',
      color: '#3b82f6',
      unit: '%',
      dataKey: 'humidity'
    },
    apparentTemperature: {
      name: 'Temp. Aparente',
      color: '#f97316',
      unit: '°C',
      dataKey: 'apparentTemperature'
    },
    windSpeed: {
      name: 'Vento (10m)',
      color: '#8b5cf6',
      unit: 'km/h',
      dataKey: 'windSpeed'
    },
    windSpeed80m: {
      name: 'Vento (80m)',
      color: '#a855f7',
      unit: 'km/h',
      dataKey: 'windSpeed80m'
    },
    rain: {
      name: 'Chuva',
      color: '#06b6d4',
      unit: 'mm',
      dataKey: 'rain'
    },
    precipitationProbability: {
      name: 'Prob. Chuva',
      color: '#0ea5e9',
      unit: '%',
      dataKey: 'precipitationProbability'
    },
    pressure: {
      name: 'Pressão',
      color: '#10b981',
      unit: 'hPa',
      dataKey: 'pressure'
    },
    dewPoint: {
      name: 'Ponto de Orvalho',
      color: '#84cc16',
      unit: '°C',
      dataKey: 'dewPoint'
    },
    cloudCover: {
      name: 'Nebulosidade',
      color: '#64748b',
      unit: '%',
      dataKey: 'cloudCover'
    }
  }), [])

  const dailyChartConfigs = useMemo(() => ({
    maxTemp: {
      name: 'Temp. Máxima',
      color: '#ef4444',
      unit: '°C',
      dataKey: 'maxTemp'
    },
    minTemp: {
      name: 'Temp. Mínima',
      color: '#3b82f6',
      unit: '°C',
      dataKey: 'minTemp'
    },
    maxApparentTemp: {
      name: 'Temp. Aparente Máx',
      color: '#f97316',
      unit: '°C',
      dataKey: 'maxApparentTemp'
    },
    maxWindSpeed: {
      name: 'Vento Máximo',
      color: '#8b5cf6',
      unit: 'km/h',
      dataKey: 'maxWindSpeed'
    }
  }), [])

  const chartTypes = useMemo(() => [
    { value: 'line', label: 'Linha' },
    { value: 'area', label: 'Área' },
    { value: 'bar', label: 'Barras' }
  ], [])

  const filteredHourlyData = useMemo(() => {
    if (!selectedHourlyDate || hourlyData.length === 0) return []

    const selectedDateStr = selectedHourlyDate.toISOString().split('T')[0]
    return hourlyData.filter(item => {
      const itemDateStr = new Date(item.date).toISOString().split('T')[0]
      return itemDateStr === selectedDateStr
    })
  }, [hourlyData, selectedHourlyDate])

  const filteredDailyData = useMemo(() => {
    if (!selectedDailyDate || dailyData.length === 0) return []

    const selectedDateStr = selectedDailyDate.toISOString().split('T')[0]
    return dailyData.filter(item => {
      const itemDateStr = new Date(item.date).toISOString().split('T')[0]
      return itemDateStr === selectedDateStr
    })
  }, [dailyData, selectedDailyDate])

  const filteredComparisonData = useMemo(() => {
    if (!selectedComparisonDate || hourlyData.length === 0) return []

    const selectedDateStr = selectedComparisonDate.toISOString().split('T')[0]
    return hourlyData.filter(item => {
      const itemDateStr = new Date(item.date).toISOString().split('T')[0]
      return itemDateStr === selectedDateStr
    })
  }, [hourlyData, selectedComparisonDate])

  const handleChartTypeChange = useCallback((value: string) => {
    setSelectedChartType(value)
  }, [])

  const handleActiveChartChange = useCallback((value: string) => {
    setActiveChart(value)
  }, [])

  const handleActiveDailyChartChange = useCallback((value: string) => {
    setActiveDailyChart(value)
  }, [])

  const renderChart = useCallback((data: any[], config: any, isDaily = false) => {
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Nenhum dado disponível para exibir</p>
        </div>
      )
    }

    const ChartComponent = selectedChartType === 'line' ? LineChart :
      selectedChartType === 'area' ? AreaChart : BarChart

    return (
      <ChartComponent
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis
          dataKey="date"
          angle={-45}
          textAnchor="end"
          height={60}
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => {
            const date = new Date(value)
            if (isDaily) {
              return date.toLocaleDateString('pt-BR', {
                weekday: 'short',
                month: 'short',
                day: '2-digit'
              })
            }
            return `${date.getHours()}:00`
          }}
        />
        <YAxis
          tick={{ fontSize: 12 }}
        />
        <Tooltip
          content={<CustomTooltip isDaily={isDaily} />}
        />
        <Legend />
        {selectedChartType === 'line' && (
          <Line
            type="monotone"
            dataKey={config.dataKey}
            name={config.name}
            stroke={config.color}
            fill={config.color}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        )}
        {selectedChartType === 'area' && (
          <Area
            type="monotone"
            dataKey={config.dataKey}
            name={config.name}
            stroke={config.color}
            fill={config.color}
            strokeWidth={2}
            fillOpacity={0.3}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        )}
        {selectedChartType === 'bar' && (
          <Bar
            dataKey={config.dataKey}
            name={config.name}
            fill={config.color}
          />
        )}
      </ChartComponent>
    )
  }, [selectedChartType])

  if (loading) {
    return (
      <div className='w-3/4 flex gap-10 flex-col mx-auto'>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[400px] w-full" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className='w-3/4 flex gap-10 flex-col mx-auto'>
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-96">
            <div className="text-red-500 text-xl mb-4">⚠️ {error}</div>
            <Button onClick={() => window.location.reload()}>
              Tentar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className='w-3/4 flex gap-10 flex-col mx-auto'>
      {currentWeather && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Temperatura Atual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${currentWeather.temperature >= 40 || currentWeather.apparentTemperature >= 40
                ? 'text-red-600'
                : ''
                }`}>
                {currentWeather.temperature.toFixed(1)}°C
              </div>
              <p className="text-xs text-muted-foreground">
                Sensação: <span className={
                  currentWeather.apparentTemperature >= 40 ? 'text-red-600 font-semibold' : ''
                }>
                  {currentWeather.apparentTemperature.toFixed(1)}°C
                </span>
                <br />
                <span className="text-green-600">
                  {formatDateTime(currentWeather.time)}
                </span>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Umidade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${currentWeather.humidity < 40 ? 'text-red-600' : ''
                }`}>
                {currentWeather.humidity}%
              </div>
              <p className="text-xs text-muted-foreground">
                {latestHourlyData?.dewPoint
                  ? `Ponto de orvalho: ${latestHourlyData.dewPoint.toFixed(1)}°C`
                  : 'Dados de orvalho indisponíveis'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Vento</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${currentWeather.windSpeed > 65 ? 'text-red-600' : ''
                }`}>
                {currentWeather.windSpeed.toFixed(1)} km/h
              </div>
              <p className="text-xs text-muted-foreground">
                {latestHourlyData?.pressure
                  ? `Pressão: ${latestHourlyData.pressure.toFixed(0)} hPa`
                  : 'Dados de pressão indisponíveis'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Precipitação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${currentWeather.rain > 0 ? 'text-blue-600' : ''
                }`}>
                {currentWeather.rain} mm
              </div>
              <p className="text-xs text-muted-foreground">
                {latestHourlyData?.precipitationProbability
                  ? `Probabilidade: ${latestHourlyData.precipitationProbability}%`
                  : 'Probabilidade indisponível'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="w-full max-w-6xl mx-auto">
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Análise Meteorológica em Tempo Real</CardTitle>
              <CardDescription>
                Dados coletados em: {currentWeather?.time ? formatDateTime(currentWeather.time) : 'N/A'}
                {currentWeather && ` | Lat: -23.5, Lon: -46.38`}
                {latestHourlyData && (
                  <span className="block text-xs text-green-600 mt-1">
                    ✓ Dados atualizados (tolerância de 1 hora)
                  </span>
                )}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={selectedChartType} onValueChange={handleChartTypeChange}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  {chartTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="hourly" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="hourly">Dados Horários</TabsTrigger>
              <TabsTrigger value="daily">Dados Diários</TabsTrigger>
              <TabsTrigger value="comparison">Comparação</TabsTrigger>
            </TabsList>

            <TabsContent value="hourly" className="pt-4">
              <div className="mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <Label className="text-sm font-medium">Dados Horários</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Mostrando dados meteorológicos por hora
                    {latestHourlyData && ` | Última atualização: ${formatDateTime(latestHourlyData.date)}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-[200px] justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedHourlyDate ? (
                            format(selectedHourlyDate, "PPP", { locale: ptBR })
                          ) : (
                            <span>Selecione uma data</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedHourlyDate}
                          onSelect={setSelectedHourlyDate}
                          disabled={(date: Date) => {
                            return !availableDates.some(availableDate =>
                              availableDate.toDateString() === date.toDateString()
                            )
                          }}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Select value={activeChart} onValueChange={handleActiveChartChange}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Selecione o gráfico" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(chartConfigs).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  {filteredHourlyData.length > 0 ? (
                    renderChart(filteredHourlyData, chartConfigs[activeChart as keyof typeof chartConfigs])
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-muted-foreground">
                        {selectedHourlyDate
                          ? `Nenhum dado horário disponível para ${format(selectedHourlyDate, "dd/MM/yyyy", { locale: ptBR })}`
                          : 'Selecione uma data'}
                      </p>
                    </div>
                  )}
                </ResponsiveContainer>
              </div>
              
              {selectedHourlyDate && filteredHourlyData.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium">Média Temp.</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold">
                        {(filteredHourlyData.reduce((sum, item) => sum + item.temperature, 0) / filteredHourlyData.length).toFixed(1)}°C
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium">Média Umidade</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold">
                        {(filteredHourlyData.reduce((sum, item) => sum + item.humidity, 0) / filteredHourlyData.length).toFixed(1)}%
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium">Média Vento</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold">
                        {(filteredHourlyData.reduce((sum, item) => sum + item.windSpeed, 0) / filteredHourlyData.length).toFixed(1)} km/h
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium">Total Chuva</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold">
                        {filteredHourlyData.reduce((sum, item) => sum + item.rain, 0).toFixed(1)} mm
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium">Horas</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-bold">
                        {filteredHourlyData.length} h
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="daily" className="pt-4">
              <div className="mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <Label className="text-sm font-medium">Dados Diários</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Mostrando dados meteorológicos diários
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-[200px] justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDailyDate ? (
                            format(selectedDailyDate, "PPP", { locale: ptBR })
                          ) : (
                            <span>Selecione uma data</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedDailyDate}
                          onSelect={setSelectedDailyDate}
                          disabled={(date: Date) => {
                            return !availableDates.some(availableDate =>
                              availableDate.toDateString() === date.toDateString()
                            )
                          }}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Select value={activeDailyChart} onValueChange={handleActiveDailyChartChange}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Selecione o gráfico" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maxTemp">Temperatura Máxima</SelectItem>
                      <SelectItem value="minTemp">Temperatura Mínima</SelectItem>
                      <SelectItem value="maxApparentTemp">Temp. Aparente Máx</SelectItem>
                      <SelectItem value="maxWindSpeed">Vento Máximo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  {filteredDailyData.length > 0 ? (
                    renderChart(filteredDailyData, {
                      ...dailyChartConfigs[activeDailyChart as keyof typeof dailyChartConfigs],
                    }, true)
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-muted-foreground">
                        {selectedDailyDate
                          ? `Nenhum dado diário disponível para ${format(selectedDailyDate, "dd/MM/yyyy", { locale: ptBR })}`
                          : 'Selecione uma data'}
                      </p>
                    </div>
                  )}
                </ResponsiveContainer>
              </div>
              
              {selectedDailyDate && filteredDailyData.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Temperatura Máxima</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-red-500">
                        {filteredDailyData[0]?.maxTemp.toFixed(1)}°C
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Temperatura Mínima</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-500">
                        {filteredDailyData[0]?.minTemp.toFixed(1)}°C
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Temp. Aparente Máx</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-500">
                        {filteredDailyData[0]?.maxApparentTemp.toFixed(1)}°C
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Vento Máximo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-purple-500">
                        {filteredDailyData[0]?.maxWindSpeed.toFixed(1)} km/h
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="comparison" className="pt-4">
              <div className="mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <Label className="text-sm font-medium">Comparação</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Compare variáveis meteorológicas
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-[200px] justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedComparisonDate ? (
                            format(selectedComparisonDate, "PPP", { locale: ptBR })
                          ) : (
                            <span>Selecione uma data</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedComparisonDate}
                          onSelect={setSelectedComparisonDate}
                          disabled={(date: Date) => {
                            return !availableDates.some(availableDate =>
                              availableDate.toDateString() === date.toDateString()
                            )
                          }}
                          initialFocus
                          locale={ptBR}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-[300px]">
                  <h3 className="text-lg font-semibold mb-2">Temperatura vs Umidade</h3>
                  <ResponsiveContainer width="100%" height="100%">
                    {filteredComparisonData.length > 0 ? (
                      <LineChart data={filteredComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(value) => {
                            const date = new Date(value)
                            return `${date.getHours()}:00`
                          }}
                        />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="temperature"
                          name="Temperatura (°C)"
                          stroke="#ef4444"
                          strokeWidth={2}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="humidity"
                          name="Umidade (%)"
                          stroke="#3b82f6"
                          strokeWidth={2}
                        />
                      </LineChart>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-muted-foreground">
                          {selectedComparisonDate
                            ? `Nenhum dado disponível para ${format(selectedComparisonDate, "dd/MM/yyyy", { locale: ptBR })}`
                            : 'Selecione uma data'}
                        </p>
                      </div>
                    )}
                  </ResponsiveContainer>
                </div>
                
                <div className="h-[300px]">
                  <h3 className="text-lg font-semibold mb-2">Vento vs Chuva</h3>
                  <ResponsiveContainer width="100%" height="100%">
                    {filteredComparisonData.length > 0 ? (
                      <BarChart data={filteredComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(value) => {
                            const date = new Date(value)
                            return `${date.getHours()}:00`
                          }}
                        />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar
                          yAxisId="left"
                          dataKey="windSpeed"
                          name="Vento (km/h)"
                          fill="#8b5cf6"
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="rain"
                          name="Chuva (mm)"
                          stroke="#06b6d4"
                          strokeWidth={2}
                        />
                      </BarChart>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-muted-foreground">
                          {selectedComparisonDate
                            ? `Nenhum dado disponível para ${format(selectedComparisonDate, "dd/MM/yyyy", { locale: ptBR })}`
                            : 'Selecione uma data'}
                        </p>
                      </div>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
              
              {selectedComparisonDate && filteredComparisonData.length > 0 && (
                <div className="mt-4 text-sm text-muted-foreground">
                  <p>Comparando dados do dia: {format(selectedComparisonDate, "dd/MM/yyyy", { locale: ptBR })}</p>
                  <p>Total de horas disponíveis: {filteredComparisonData.length}</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Sobre os Dados</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>• Dados coletados em intervalos regulares através da API Open-Meteo</p>
              <p>• Localização: São Paulo, Brasil (Lat: -23.5, Lon: -46.38)</p>
              <p>• Vento 80m refere-se à velocidade do vento a 80 metros de altura</p>
              <p>• Temperatura aparente considera umidade e vento para sensação térmica</p>
              <p className="text-green-600">• Dados atuais: Temperatura mostrada com tolerância de -1 hora para a hora atual</p>
              {selectedHourlyDate && (
                <p className="text-blue-600">
                  • Data selecionada (Horários): {format(selectedHourlyDate, "dd/MM/yyyy", { locale: ptBR })}
                </p>
              )}
              {selectedDailyDate && (
                <p className="text-blue-600">
                  • Data selecionada (Diários): {format(selectedDailyDate, "dd/MM/yyyy", { locale: ptBR })}
                </p>
              )}
              {selectedComparisonDate && (
                <p className="text-blue-600">
                  • Data selecionada (Comparação): {format(selectedComparisonDate, "dd/MM/yyyy", { locale: ptBR })}
                </p>
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}