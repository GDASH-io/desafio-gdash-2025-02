export interface Current {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  wind_speed_10m: number;
  rain: number;
}

export interface Hourly {
  date: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  rain: number[];
  precipitation_probability: number[];
  dew_point_2m: number[];
  surface_pressure: number[];
  wind_speed_10m: number[];
  wind_speed_80m: number[];
  cloud_cover_high: number[];
}

export interface Daily {
  date: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_min: number[];
  apparent_temperature_max: number[];
  wind_speed_10m_max: number[];
}

export interface WeatherResponse {
  timestamp: string;
  latitude: number;
  longitude: number;
  current: Current;
  hourly: Hourly;
  daily: Daily;
}