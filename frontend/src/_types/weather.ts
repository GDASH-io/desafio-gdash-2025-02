export interface ForecastPoint {
  hour: number;
  temperature: number;
}

export interface Weather {
  _id: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  condition: string;
  weather_code: number;
  precipitation_mm?: number;
  rain_probability?: number;
  forecast?: ForecastPoint[];
  source: string;
  created_at: string;
}
