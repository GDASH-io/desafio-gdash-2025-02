import { WeatherLog } from '@/domain/weather/entities/weather-log';

export class WeatherLogPresenter {
  static toHTTP(weatherLog: WeatherLog) {
    return {
      id: weatherLog.id.toString(),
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
