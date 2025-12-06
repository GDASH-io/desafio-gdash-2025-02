import { WeatherLog } from '@/domain/weather/entities/weather-log';

export interface WeatherFilters {
  startDate?: Date;
  endDate?: Date;
  location?: string;
}

export abstract class WeatherRepository {
  abstract create(weatherLog: WeatherLog): Promise<void>;
  abstract findById(id: string): Promise<WeatherLog | null>;
  abstract findMany(filters?: WeatherFilters): Promise<WeatherLog[]>;
  abstract findRecent(limit: number): Promise<WeatherLog[]>;
  abstract delete(id: string): Promise<void>;
  abstract count(): Promise<number>;
}
