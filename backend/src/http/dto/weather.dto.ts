export interface ForecastPoint {
  hour: number;
  temperature: number;
}

export class WeatherDTO {
  temperature: number;
  humidity: number;
  windSpeed: number;

  condition: string;
  weather_code: number;

  city?: string;

  rain_mm?: number;
  rain_probability?: number;

  forecast?: ForecastPoint[];

  source: string;
}
