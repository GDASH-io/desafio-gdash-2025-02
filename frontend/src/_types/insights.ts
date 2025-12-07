export interface Insights{
  average_temperature: number,
  average_humidity: number,
  trend: string,
  comfort_score: number,
  classification: string,
  alerts: string[],
  summary: string
}