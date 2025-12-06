import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { WeatherLog } from '@/domain/weather/entities/weather-log';
import { WeatherLogDocument } from '@/infra/database/mongoose/schemas/weather-log.schema';

export class WeatherLogMapper {
  static toDomain(raw: WeatherLogDocument): WeatherLog {
    return WeatherLog.create(
      {
        location: raw.location,
        latitude: raw.latitude,
        longitude: raw.longitude,
        temperature: raw.temperature,
        humidity: raw.humidity,
        windSpeed: raw.windSpeed,
        weatherCondition: raw.weatherCondition,
        rainProbability: raw.rainProbability,
        timestamp: raw.timestamp,
        collectedAt: raw.collectedAt,
      },
      new UniqueEntityID(raw._id.toString()),
    );
  }

  static toPersistence(weatherLog: WeatherLog) {
    return {
      location: weatherLog.location,
      latitude: weatherLog.latitude,
      longitude: weatherLog.longitude,
      temperature: weatherLog.temperature,
      humidity: weatherLog.humidity,
      windSpeed: weatherLog.windSpeed,
      weatherCondition: weatherLog.weatherCondition,
      rainProbability: weatherLog.rainProbability,
      timestamp: weatherLog.timestamp,
      collectedAt: weatherLog.collectedAt,
    };
  }
}
