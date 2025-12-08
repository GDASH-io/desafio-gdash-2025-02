import { Schema } from 'mongoose';

// Schema Typescript
export interface WeatherLog  {
  temperature: number;
  feels_like: number;
  humidity: number;
  precipitation: number;
  rain: number;
  condition: string;
  weather_code: number;
  cloud_cover: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  wind_gust: number;
  rain_probability: number;
  createdAt: Date;
  updatedAt: Date;
}

// Schema  MongoDB
export const WeatherLogSchema = new Schema(
  {
    temperature: Number,
    feels_like: Number,
    humidity: Number,
    precipitation: Number,
    rain: Number,
    condition: String,
    weather_code: Number,
    cloud_cover: Number,
    pressure: Number,
    wind_speed: Number,
    wind_direction: Number,
    wind_gust: Number,
    rain_probability: Number,
  },
  { timestamps: true },
);


