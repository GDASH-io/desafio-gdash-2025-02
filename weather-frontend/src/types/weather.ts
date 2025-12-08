export interface WeatherData {
  _id: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  precipitation: number;
  rain: number;
  condition: string;
  cloud_cover: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  wind_gust: number;
  rain_probability: number;
  createdAt: string;
}
