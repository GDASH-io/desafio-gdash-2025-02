export interface Weather {
  _id: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  condition: string;
  weather_code: number;
  precipitation_mm?: number;
  rain_probability?: number;
  source: string;
  created_at: string;
}
